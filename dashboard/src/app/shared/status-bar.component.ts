import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { EngineStatus } from '../core/services/websocket.service';

@Component({
  selector: 'app-status-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-6 text-sm border border-gray-800 rounded-lg px-4 py-2 bg-gray-900">
      <span class="flex items-center gap-2">
        <span class="w-2 h-2 rounded-full"
              [class]="status()?.killSwitchActive ? 'bg-red-500' : 'bg-green-500 animate-pulse'">
        </span>
        {{ status()?.killSwitchActive ? 'HALTED' : 'LIVE' }}
      </span>

      @if (status()?.paperMode) {
        <span class="bg-yellow-900 text-yellow-300 px-2 py-0.5 rounded text-xs font-bold">PAPER</span>
      }

      <span class="text-gray-400">
        Positions: <span class="text-white">{{ status()?.openPositions ?? 0 }}</span>
      </span>
    </div>
  `,
})
export class StatusBarComponent {
  readonly status = input<EngineStatus | undefined>();
}
