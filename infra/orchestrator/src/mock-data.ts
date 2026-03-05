import type { Position, HistoryTrade } from './types.js';

const now = Date.now();
const min = (n: number) => n * 60_000;

export const MOCK_POSITIONS: Position[] = [
  {
    tokenId: '0xabc1',
    marketQuestion: 'Will Real Madrid win vs Barcelona? (La Liga, Mar 5)',
    outcome: 'YES',
    side: 'BUY',
    size: 85.00,
    entryPrice: 0.71,
    currentPrice: 0.78,
    unrealisedPnl: 8.38,
    openedAt: now - min(18),
  },
  {
    tokenId: '0xabc2',
    marketQuestion: 'Will Man City score in the first half? (EPL, Mar 5)',
    outcome: 'YES',
    side: 'BUY',
    size: 60.00,
    entryPrice: 0.69,
    currentPrice: 0.64,
    unrealisedPnl: -4.35,
    openedAt: now - min(7),
  },
];

export const MOCK_TRADES: HistoryTrade[] = [
  {
    id: 'trade-001',
    marketQuestion: 'Will Arsenal beat Chelsea? (EPL, Mar 4)',
    outcome: 'YES',
    side: 'BUY',
    entryPrice: 0.72,
    exitPrice: 0.95,
    size: 100.00,
    fee: 0.50,
    realisedPnl: 22.50,
    executedAt: now - min(60 * 24 + 30),
  },
  {
    id: 'trade-002',
    marketQuestion: 'Will Bayern score 3+ goals vs Dortmund? (Bundesliga, Mar 4)',
    outcome: 'YES',
    side: 'BUY',
    entryPrice: 0.70,
    exitPrice: 0.30,
    size: 50.00,
    fee: 0.25,
    realisedPnl: -20.25,
    executedAt: now - min(60 * 22),
  },
  {
    id: 'trade-003',
    marketQuestion: 'Will PSG win vs Lyon? (Ligue 1, Mar 3)',
    outcome: 'YES',
    side: 'BUY',
    entryPrice: 0.68,
    exitPrice: 0.95,
    size: 75.00,
    fee: 0.38,
    realisedPnl: 19.87,
    executedAt: now - min(60 * 48),
  },
  {
    id: 'trade-004',
    marketQuestion: 'Will Juventus win vs Inter? (Serie A, Mar 2)',
    outcome: 'YES',
    side: 'BUY',
    entryPrice: 0.73,
    exitPrice: null,
    size: 40.00,
    fee: 0.20,
    realisedPnl: null,
    executedAt: now - min(60 * 72),
  },
];
