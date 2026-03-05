import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { WebSocketService, HistoryTrade } from '../../core/services/websocket.service';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [DecimalPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-4">
      <div class="flex items-center justify-between">
        <h1 class="text-lg font-bold text-gray-100">Trade History</h1>
        <div class="flex items-center gap-6 text-sm text-gray-500">
          <span>
            Trades: <span class="text-gray-300">{{ trades().length }}</span>
          </span>
          <span>
            Realised P&L:
            <span class="font-bold"
                  [class]="totalRealisedPnl() >= 0 ? 'text-green-400' : 'text-red-400'">
              {{ totalRealisedPnl() >= 0 ? '+' : '' }}{{ totalRealisedPnl() | number:'1.2-2' }} USDC
            </span>
          </span>
          <span>
            Win rate:
            <span class="text-gray-300">{{ winRate() }}%</span>
          </span>
        </div>
      </div>

      @if (trades().length === 0) {
        <div class="bg-gray-900 border border-gray-800 rounded-lg p-12 text-center">
          <p class="text-gray-500 text-sm">No trades yet</p>
        </div>
      } @else {
        <div class="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-gray-800 text-gray-500 text-xs uppercase tracking-wider">
                <th class="text-left px-4 py-3">Date</th>
                <th class="text-left px-4 py-3">Market</th>
                <th class="text-center px-4 py-3">Outcome</th>
                <th class="text-center px-4 py-3">Side</th>
                <th class="text-right px-4 py-3">Size</th>
                <th class="text-right px-4 py-3">Entry</th>
                <th class="text-right px-4 py-3">Exit</th>
                <th class="text-right px-4 py-3">Fee</th>
                <th class="text-right px-4 py-3">Realised P&L</th>
              </tr>
            </thead>
            <tbody>
              @for (t of trades(); track t.id) {
                <tr class="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                  <td class="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                    {{ t.executedAt | date:'MMM d, HH:mm' }}
                  </td>
                  <td class="px-4 py-3 text-gray-200 max-w-xs">
                    <span class="block truncate" [title]="t.marketQuestion">
                      {{ t.marketQuestion }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span class="px-2 py-0.5 rounded text-xs font-bold"
                          [class]="t.outcome === 'YES'
                            ? 'bg-green-900 text-green-300'
                            : 'bg-red-900 text-red-300'">
                      {{ t.outcome }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span class="px-2 py-0.5 rounded text-xs font-bold"
                          [class]="t.side === 'BUY'
                            ? 'bg-blue-900 text-blue-300'
                            : 'bg-orange-900 text-orange-300'">
                      {{ t.side }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-right text-gray-300">
                    {{ t.size | number:'1.2-2' }}
                  </td>
                  <td class="px-4 py-3 text-right text-gray-400">
                    {{ t.entryPrice | number:'1.2-2' }}
                  </td>
                  <td class="px-4 py-3 text-right text-gray-400">
                    @if (t.exitPrice !== null) {
                      {{ t.exitPrice | number:'1.2-2' }}
                    } @else {
                      <span class="text-gray-600">open</span>
                    }
                  </td>
                  <td class="px-4 py-3 text-right text-gray-500">
                    {{ t.fee | number:'1.2-2' }}
                  </td>
                  <td class="px-4 py-3 text-right font-bold">
                    @if (t.realisedPnl !== null) {
                      <span [class]="t.realisedPnl >= 0 ? 'text-green-400' : 'text-red-400'">
                        {{ t.realisedPnl >= 0 ? '+' : '' }}{{ t.realisedPnl | number:'1.2-2' }}
                      </span>
                    } @else {
                      <span class="text-gray-600">—</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class HistoryComponent {
  private readonly ws = inject(WebSocketService);

  readonly trades = this.ws.tradeHistory;

  readonly totalRealisedPnl = computed(() =>
    this.trades()
      .filter(t => t.realisedPnl !== null)
      .reduce((s, t) => s + (t.realisedPnl ?? 0), 0)
  );

  readonly winRate = computed(() => {
    const closed = this.trades().filter(t => t.realisedPnl !== null);
    if (closed.length === 0) return 0;
    const wins = closed.filter(t => (t.realisedPnl ?? 0) > 0).length;
    return Math.round((wins / closed.length) * 100);
  });
}
