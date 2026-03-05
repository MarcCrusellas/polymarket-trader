import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-950 text-gray-100 font-mono">
      <nav class="border-b border-gray-800 px-6 py-3 flex items-center gap-6">
        <span class="text-green-400 font-bold text-lg">POLY TRADER</span>

        <a routerLink="/"
           routerLinkActive="text-white"
           [routerLinkActiveOptions]="{ exact: true }"
           class="text-gray-500 hover:text-gray-300 text-sm transition-colors">
          Dashboard
        </a>
        <a routerLink="/positions"
           routerLinkActive="text-white"
           class="text-gray-500 hover:text-gray-300 text-sm transition-colors">
          Positions
        </a>
        <a routerLink="/history"
           routerLinkActive="text-white"
           class="text-gray-500 hover:text-gray-300 text-sm transition-colors">
          History
        </a>
      </nav>
      <router-outlet />
    </div>
  `,
})
export class AppComponent {}
