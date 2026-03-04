import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { WebSocketService } from '../../core/services/websocket.service';
import { KillSwitchComponent } from '../../shared/kill-switch.component';
import { StatusBarComponent } from '../../shared/status-bar.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [KillSwitchComponent, StatusBarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6">
      <app-status-bar [status]="ws.latestStatus()" />

      <div class="grid grid-cols-3 gap-4">
        <div class="col-span-2 bg-gray-900 rounded-lg p-4 border border-gray-800">
          <h2 class="text-sm text-gray-400 mb-2">Open Positions</h2>
          <!-- TODO Phase 4: positions table -->
          <p class="text-gray-600 text-sm">No open positions</p>
        </div>

        <div class="space-y-4">
          <div class="bg-gray-900 rounded-lg p-4 border border-gray-800">
            <h2 class="text-sm text-gray-400 mb-1">Daily P&L</h2>
            <p class="text-2xl font-bold" [class]="pnlClass()">
              {{ pnlDisplay() }}
            </p>
          </div>

          <app-kill-switch />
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
