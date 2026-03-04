import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { WebSocketService } from '../core/services/websocket.service';

@Component({
  selector: 'app-kill-switch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!confirming()) {
      <button
        class="w-full bg-red-900 hover:bg-red-700 border border-red-600 text-red-200
               font-bold py-3 px-4 rounded-lg transition-colors"
        (click)="confirming.set(true)">
        KILL SWITCH
      </button>
    } @else {
      <div class="bg-red-950 border border-red-500 rounded-lg p-4 space-y-2">
        <p class="text-red-300 text-sm font-bold">Cancel ALL orders?</p>
        <div class="flex gap-2">
          <button
            class="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-2 rounded"
            (click)="confirm()">
            CONFIRM
          </button>
          <button
            class="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-2 rounded"
            (click)="confirming.set(false)">
            Cancel
          </button>
        </div>
      </div>
    }
  `,
})
export class KillSwitchComponent {
  protected readonly confirming = signal(false);
  private readonly ws = inject(WebSocketService);

  confirm(): void {
    this.ws.killSwitch();
    this.confirming.set(false);
  }
}
