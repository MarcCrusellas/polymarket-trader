import { Injectable, OnDestroy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, share } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../environments/environment';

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

@Injectable({ providedIn: 'root' })
export class WebSocketService implements OnDestroy {
  private readonly socket: Socket = io(environment.wsUrl, { transports: ['websocket'] });

  readonly status$ = new Observable<EngineStatus>(obs =>
    this.socket.on('status', (d: EngineStatus) => obs.next(d))
  ).pipe(share());

  readonly prices$ = new Observable<PriceTick>(obs =>
    this.socket.on('price', (d: PriceTick) => obs.next(d))
  ).pipe(share());

  readonly positions$ = new Observable<Position[]>(obs =>
    this.socket.on('positions', (d: Position[]) => obs.next(d))
  ).pipe(share());

  readonly tradeHistory$ = new Observable<HistoryTrade[]>(obs =>
    this.socket.on('trade_history', (d: HistoryTrade[]) => obs.next(d))
  ).pipe(share());

  readonly latestStatus  = toSignal(this.status$);
  readonly latestPrice   = toSignal(this.prices$);
  readonly positions     = toSignal(this.positions$,    { initialValue: [] as Position[] });
  readonly tradeHistory  = toSignal(this.tradeHistory$, { initialValue: [] as HistoryTrade[] });

  ngOnDestroy(): void {
    this.socket.disconnect();
  }
}
