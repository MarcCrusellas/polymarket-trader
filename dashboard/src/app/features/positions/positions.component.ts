import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { WebSocketService, Position } from '../../core/services/websocket.service';

@Component({
  selector: 'app-positions',
  standalone: true,
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-4">
      <div class="flex items-center justify-between">
        <h1 class="text-lg font-bold text-gray-100">Open Positions</h1>
        <span class="text-sm text-gray-500">
          {{ positions().length }} position{{ positions().length !== 1 ? 's' : '' }}
        </span>
      </div>

      @if (positions().length === 0) {
        <div class="bg-gray-900 border border-gray-800 rounded-lg p-12 text-center">
          <p class="text-gray-500 text-sm">No open positions</p>
        </div>
      } @else {
        <div class="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-gray-800 text-gray-500 text-xs uppercase tracking-wider">
                <th class="text-left px-4 py-3">Market</th>
                <th class="text-center px-4 py-3">Outcome</th>
                <th class="text-center px-4 py-3">Side</th>
                <th class="text-right px-4 py-3">Size (USDC)</th>
                <th class="text-right px-4 py-3">Entry</th>
                <th class="text-right px-4 py-3">Current</th>
                <th class="text-right px-4 py-3">Unreal. P&L</th>
                <th class="text-right px-4 py-3">Age</th>
              </tr>
            </thead>
            <tbody>
              @for (pos of positions(); track pos.tokenId) {
                <tr class="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                  <td class="px-4 py-3 text-gray-200 max-w-xs">
                    <span class="block truncate" [title]="pos.marketQuestion">
                      {{ pos.marketQuestion }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span class="px-2 py-0.5 rounded text-xs font-bold"
                          [class]="pos.outcome === 'YES'
                            ? 'bg-green-900 text-green-300'
                            : 'bg-red-900 text-red-300'">
                      {{ pos.outcome }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span class="px-2 py-0.5 rounded text-xs font-bold"
                          [class]="pos.side === 'BUY'
                            ? 'bg-blue-900 text-blue-300'
                            : 'bg-orange-900 text-orange-300'">
                      {{ pos.side }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-right text-gray-300">
                    {{ pos.size | number:'1.2-2' }}
                  </td>
                  <td class="px-4 py-3 text-right text-gray-400">
                    {{ pos.entryPrice | number:'1.2-2' }}
                  </td>
                  <td class="px-4 py-3 text-right font-mono">
                    <span [class]="pos.currentPrice > pos.entryPrice ? 'text-green-400' : 'text-red-400'">
                      {{ pos.currentPrice | number:'1.2-2' }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-right font-bold"
                      [class]="pos.unrealisedPnl >= 0 ? 'text-green-400' : 'text-red-400'">
                    {{ pos.unrealisedPnl >= 0 ? '+' : '' }}{{ pos.unrealisedPnl | number:'1.2-2' }}
                  </td>
                  <td class="px-4 py-3 text-right text-gray-500 text-xs">
                    {{ age(pos.openedAt) }}
                  </td>
                </tr>
              }
            </tbody>
            <tfoot>
              <tr class="border-t border-gray-700 text-xs font-bold">
                <td class="px-4 py-3 text-gray-500" colspan="3">Total</td>
                <td class="px-4 py-3 text-right text-gray-300">
                  {{ totalSize() | number:'1.2-2' }} USDC
                </td>
                <td colspan="2"></td>
                <td class="px-4 py-3 text-right"
                    [class]="totalPnl() >= 0 ? 'text-green-400' : 'text-red-400'">
                  {{ totalPnl() >= 0 ? '+' : '' }}{{ totalPnl() | number:'1.2-2' }}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      }
    </div>
  `,
})
export class PositionsComponent {
  private readonly ws = inject(WebSocketService);

  readonly positions = this.ws.positions;

  readonly totalSize = computed(() =>
    this.positions().reduce((s, p) => s + p.size, 0)
  );

  readonly totalPnl = computed(() =>
    this.positions().reduce((s, p) => s + p.unrealisedPnl, 0)
  );

  age(openedAt: number): string {
    const ms = Date.now() - openedAt;
    const min = Math.floor(ms / 60_000);
    if (min < 60) return `${min}m`;
    const h = Math.floor(min / 60);
    if (h < 24) return `${h}h ${min % 60}m`;
    return `${Math.floor(h / 24)}d`;
  }
}
