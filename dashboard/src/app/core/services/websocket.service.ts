import { inject, Injectable, OnDestroy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, Subject, fromEvent, share } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../environments/environment';

export interface PriceTick {
  tokenId: string;
  price: number;
  tsMs: number;
}

export interface TradeUpdate {
  positionId: string;
  action: 'open' | 'close';
  price: number;
  reason?: string;
}

export interface EngineStatus {
  paperMode: boolean;
  dailyPnl: number;
  openPositions: number;
  killSwitchActive: boolean;
}

@Injectable({ providedIn: 'root' })
export class WebSocketService implements OnDestroy {
  private readonly socket: Socket = io(environment.wsUrl, { transports: ['websocket'] });

  readonly prices$ = new Observable<PriceTick>(obs =>
    this.socket.on('price', (d: PriceTick) => obs.next(d))
  ).pipe(share());

  readonly trades$ = new Observable<TradeUpdate>(obs =>
    this.socket.on('trade', (d: TradeUpdate) => obs.next(d))
  ).pipe(share());

  readonly status$ = new Observable<EngineStatus>(obs =>
    this.socket.on('status', (d: EngineStatus) => obs.next(d))
  ).pipe(share());

  /** Signal version — components just read this.  */
  readonly latestPrice = toSignal(this.prices$);
  readonly latestStatus = toSignal(this.status$);

  killSwitch(): void {
    this.socket.emit('kill_switch');
  }

  ngOnDestroy(): void {
    this.socket.disconnect();
  }
}
