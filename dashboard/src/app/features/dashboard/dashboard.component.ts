import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { WebSocketService } from '../../core/services/websocket.service';
import { RouterLink } from '@angular/router';
import { StatusBarComponent } from '../../shared/status-bar.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [StatusBarComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6">
      <app-status-bar [status]="ws.latestStatus()" />

      <div class="grid grid-cols-3 gap-4">
        <div class="col-span-2 bg-gray-900 rounded-lg p-4 border border-gray-800">
          <h2 class="text-sm text-gray-400 mb-2">Open Positions</h2>
          @if (ws.positions().length === 0) {
            <p class="text-gray-600 text-sm">No open positions</p>
          } @else {
            <p class="text-gray-400 text-sm">
              {{ ws.positions().length }} active —
              <a routerLink="/positions" class="text-green-400 hover:underline text-xs">view all</a>
            </p>
            @for (pos of ws.positions().slice(0, 3); track pos.tokenId) {
              <div class="flex items-center justify-between py-1.5 border-b border-gray-800 text-xs">
                <span class="text-gray-300 truncate max-w-xs">{{ pos.marketQuestion }}</span>
                <span [class]="pos.unrealisedPnl >= 0 ? 'text-green-400' : 'text-red-400'">
                  {{ pos.unrealisedPnl >= 0 ? '+' : '' }}{{ pos.unrealisedPnl.toFixed(2) }}
                </span>
              </div>
            }
          }
        </div>

        <div class="space-y-4">
          <div class="bg-gray-900 rounded-lg p-4 border border-gray-800">
            <h2 class="text-sm text-gray-400 mb-1">Daily P&L</h2>
            <p class="text-2xl font-bold" [class]="pnlClass()">
              {{ pnlDisplay() }}
            </p>
          </div>

          <div class="bg-gray-900 rounded-lg p-4 border border-gray-800">
            <h2 class="text-sm text-gray-400 mb-1">Trades Today</h2>
            <p class="text-2xl font-bold text-gray-300">
              {{ ws.tradeHistory().length }}
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent {
  readonly ws = inject(WebSocketService);

  protected readonly pnlDisplay = computed(() => {
    const pnl = this.ws.latestStatus()?.dailyPnl ?? 0;
    return (pnl >= 0 ? '+' : '') + pnl.toFixed(2) + ' USDC';
  });

  protected readonly pnlClass = computed(() =>
    (this.ws.latestStatus()?.dailyPnl ?? 0) >= 0
      ? 'text-green-400'
      : 'text-red-400'
  );
}
