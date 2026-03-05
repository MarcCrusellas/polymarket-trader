import { createServer } from 'http';
import { Server, type Socket } from 'socket.io';
import { createRedisSubscriber } from './redis.js';
import { MOCK_POSITIONS, MOCK_TRADES } from './mock-data.js';
import type { EngineStatus, PriceTick, Position, HistoryTrade } from './types.js';

const MOCK_MODE = process.env.MOCK_MODE === 'true';
const PORT = Number(process.env.PORT ?? 4000);

// ── In-memory state cache ─────────────────────────────────────────────────────
// Sent to every new client on connect so they don't wait for the next publish.
let cachedStatus: EngineStatus | null = null;
let cachedPositions: Position[] = [];
let cachedTrades: HistoryTrade[] = [];

// ── Socket.IO server ──────────────────────────────────────────────────────────
const http = createServer();
const io = new Server(http, {
  cors: { origin: '*' },
});

io.on('connection', (socket: Socket) => {
  console.log('[ws] + client', socket.id);

  // Flush current state to the new client immediately.
  if (cachedStatus) socket.emit('status', cachedStatus);
  if (cachedPositions.length) socket.emit('positions', cachedPositions);
  if (cachedTrades.length) socket.emit('trade_history', cachedTrades);

  socket.on('disconnect', () => console.log('[ws] - client', socket.id));
});

// ── Redis mode ────────────────────────────────────────────────────────────────
async function startRedisMode(): Promise<void> {
  const sub = createRedisSubscriber();
  await sub.connect();

  const channels = ['engine:status', 'engine:price', 'engine:positions', 'engine:trades'];
  await sub.subscribe(...channels);

  sub.on('message', (channel: string, message: string) => {
    try {
      const data = JSON.parse(message);
      switch (channel) {
        case 'engine:status':
          cachedStatus = data as EngineStatus;
          io.emit('status', data);
          break;
        case 'engine:price':
          io.emit('price', data as PriceTick);
          break;
        case 'engine:positions':
          cachedPositions = data as Position[];
          io.emit('positions', data);
          break;
        case 'engine:trades':
          cachedTrades = data as HistoryTrade[];
          io.emit('trade_history', data);
          break;
      }
    } catch (err) {
      console.error('[redis] parse error on', channel, err);
    }
  });

  console.log('[orchestrator] subscribed to Redis channels:', channels.join(', '));
}

// ── Mock mode ─────────────────────────────────────────────────────────────────
function startMockMode(): void {
  console.log('[mock] emitting synthetic data');

  cachedPositions = MOCK_POSITIONS;
  cachedTrades = MOCK_TRADES;

  let pnl = 12.5;
  cachedStatus = { paperMode: true, dailyPnl: pnl, openPositions: cachedPositions.length, killSwitchActive: false };

  // Status heartbeat every 2s
  setInterval(() => {
    pnl += (Math.random() - 0.48) * 1.5;
    cachedStatus = {
      paperMode: true,
      dailyPnl: pnl,
      openPositions: cachedPositions.length,
      killSwitchActive: false,
    };
    io.emit('status', cachedStatus);
  }, 2000);

  // Jitter position prices every 3s
  setInterval(() => {
    cachedPositions = cachedPositions.map(p => {
      const newPrice = Math.min(0.98, Math.max(0.02, p.currentPrice + (Math.random() - 0.5) * 0.03));
      return { ...p, currentPrice: newPrice, unrealisedPnl: (newPrice - p.entryPrice) * p.size };
    });
    io.emit('positions', cachedPositions);
  }, 3000);
}

// ── Boot ──────────────────────────────────────────────────────────────────────
http.listen(PORT, () => {
  console.log(`[orchestrator] :${PORT}  mode=${MOCK_MODE ? 'MOCK' : 'REDIS'}`);

  if (MOCK_MODE) {
    startMockMode();
  } else {
    startRedisMode().catch(err => {
      console.warn('[redis] unreachable, falling back to mock:', err.message);
      startMockMode();
    });
  }
});
