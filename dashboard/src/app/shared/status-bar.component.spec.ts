import { TestBed } from '@angular/core/testing';
import { provideExperimentalZonelessChangeDetection } from '@angular/core';
import { describe, it, expect, beforeEach } from 'vitest';
import { StatusBarComponent } from './status-bar.component';
import { EngineStatus } from '../core/services/websocket.service';

function makeStatus(overrides: Partial<EngineStatus> = {}): EngineStatus {
  return {
    paperMode: false,
    dailyPnl: 0,
    openPositions: 0,
    killSwitchActive: false,
    ...overrides,
  };
}

describe('StatusBarComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StatusBarComponent],
      providers: [provideExperimentalZonelessChangeDetection()],
    });
  });

  it('shows LIVE when kill switch is inactive', () => {
    const fixture = TestBed.createComponent(StatusBarComponent);
    fixture.componentRef.setInput('status', makeStatus({ killSwitchActive: false }));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('LIVE');
  });

  it('shows HALTED when kill switch is active', () => {
    const fixture = TestBed.createComponent(StatusBarComponent);
    fixture.componentRef.setInput('status', makeStatus({ killSwitchActive: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('HALTED');
  });

  it('shows PAPER badge in paper mode', () => {
    const fixture = TestBed.createComponent(StatusBarComponent);
    fixture.componentRef.setInput('status', makeStatus({ paperMode: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('PAPER');
  });

  it('does not show PAPER badge outside paper mode', () => {
    const fixture = TestBed.createComponent(StatusBarComponent);
    fixture.componentRef.setInput('status', makeStatus({ paperMode: false }));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('PAPER');
  });

  it('displays open position count', () => {
    const fixture = TestBed.createComponent(StatusBarComponent);
    fixture.componentRef.setInput('status', makeStatus({ openPositions: 3 }));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('3');
  });

  it('renders without crashing when status is undefined', () => {
    const fixture = TestBed.createComponent(StatusBarComponent);
    fixture.componentRef.setInput('status', undefined);
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});
