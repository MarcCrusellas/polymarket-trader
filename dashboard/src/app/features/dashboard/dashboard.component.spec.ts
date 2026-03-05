import { TestBed } from '@angular/core/testing';
import { provideExperimentalZonelessChangeDetection, signal } from '@angular/core';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DashboardComponent } from './dashboard.component';
import { WebSocketService, EngineStatus } from '../../core/services/websocket.service';

function makeMockWs(statusOverrides: Partial<EngineStatus> = {}) {
  const status: EngineStatus = {
    paperMode: true,
    dailyPnl: 0,
    openPositions: 0,
    killSwitchActive: false,
    ...statusOverrides,
  };
  return {
    latestStatus: signal(status),
    latestPrice: signal(undefined),
    killSwitch: vi.fn(),
  };
}

describe('DashboardComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideExperimentalZonelessChangeDetection(),
        { provide: WebSocketService, useValue: makeMockWs() },
      ],
    });
  });

  it('renders without crashing', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    expect(() => fixture.detectChanges()).not.toThrow();
  });

  it('shows positive P&L in green with + prefix', () => {
    TestBed.overrideProvider(WebSocketService, {
      useValue: makeMockWs({ dailyPnl: 123.45 }),
    });
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    const pnlEl: HTMLElement = fixture.nativeElement.querySelector('[class*="text-green"]');
    expect(pnlEl.textContent).toContain('+123.45 USDC');
  });

  it('shows negative P&L in red without + prefix', () => {
    TestBed.overrideProvider(WebSocketService, {
      useValue: makeMockWs({ dailyPnl: -50 }),
    });
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    const pnlEl: HTMLElement = fixture.nativeElement.querySelector('[class*="text-red"]');
    expect(pnlEl.textContent).toContain('-50.00 USDC');
  });

  it('shows 0.00 P&L when status is undefined', () => {
    TestBed.overrideProvider(WebSocketService, {
      useValue: { latestStatus: signal(undefined), latestPrice: signal(undefined), killSwitch: vi.fn() },
    });
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('+0.00 USDC');
  });
});
