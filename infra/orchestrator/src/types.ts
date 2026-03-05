// Shared types — must stay in sync with Angular's websocket.service.ts

export interface EngineStatus {
  paperMode: boolean;
  dailyPnl: number;
  openPositions: number;
  killSwitchActive: boolean;
}

export interface PriceTick {
  tokenId: string;
  price: number;
  tsMs: number;
}

export interface Position {
  tokenId: string;
  marketQuestion: string;
  outcome: 'YES' | 'NO';
  side: 'BUY' | 'SELL';
  size: number;         // USDC notional
  entryPrice: number;   // 0–1
  currentPrice: number; // 0–1
  unrealisedPnl: number;
  openedAt: number;     // unix ms
}

export interface HistoryTrade {
  id: string;
  marketQuestion: string;
  outcome: 'YES' | 'NO';
  side: 'BUY' | 'SELL';
  entryPrice: number;
  exitPrice: number | null;
  size: number;
  fee: number;
  realisedPnl: number | null;
  executedAt: number; // unix ms
}
