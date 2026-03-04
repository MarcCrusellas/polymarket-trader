import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-950 text-gray-100 font-mono">
      <nav class="border-b border-gray-800 px-6 py-3 flex items-center gap-4">
        <span class="text-green-400 font-bold text-lg">POLY TRADER</span>
        <span class="text-gray-500 text-sm">live sports</span>
      </nav>
      <router-outlet />
    </div>
  `,
})
export class AppComponent {}
