import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';

// Kill switch is DISABLED in read-only mode.
// Re-enable in Phase 4 by injecting WebSocketService and calling ws.killSwitch().
@Component({
  selector: 'app-kill-switch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      disabled
      class="w-full bg-gray-900 border border-gray-700 text-gray-600 font-bold py-3 px-4
             rounded-lg cursor-not-allowed"
      title="Kill switch disabled — read-only mode">
      KILL SWITCH (disabled)
    </button>
  `,
})
export class KillSwitchComponent {
  // Phase 4: restore confirm flow + ws.killSwitch() emit
  protected readonly confirming = signal(false);
}
