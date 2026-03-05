import { TestBed } from '@angular/core/testing';
import { provideExperimentalZonelessChangeDetection } from '@angular/core';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { KillSwitchComponent } from './kill-switch.component';
import { WebSocketService } from '../core/services/websocket.service';

describe('KillSwitchComponent', () => {
  let killSwitchSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    killSwitchSpy = vi.fn();
    TestBed.configureTestingModule({
      imports: [KillSwitchComponent],
      providers: [
        provideExperimentalZonelessChangeDetection(),
        { provide: WebSocketService, useValue: { killSwitch: killSwitchSpy } },
      ],
    });
  });

  it('shows KILL SWITCH button by default', () => {
    const fixture = TestBed.createComponent(KillSwitchComponent);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn.textContent.trim()).toBe('KILL SWITCH');
  });

  it('shows confirmation panel after clicking KILL SWITCH', () => {
    const fixture = TestBed.createComponent(KillSwitchComponent);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Cancel ALL orders?');
  });

  it('calls ws.killSwitch() and hides panel on CONFIRM', () => {
    const fixture = TestBed.createComponent(KillSwitchComponent);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click(); // open confirm
    fixture.detectChanges();
    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('button');
    buttons[0].click(); // CONFIRM
    fixture.detectChanges();
    expect(killSwitchSpy).toHaveBeenCalledOnce();
    // returns to initial state
    expect(fixture.nativeElement.querySelector('button').textContent.trim()).toBe('KILL SWITCH');
  });

  it('hides confirmation panel on Cancel without calling killSwitch', () => {
    const fixture = TestBed.createComponent(KillSwitchComponent);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('button');
    buttons[1].click(); // Cancel
    fixture.detectChanges();
    expect(killSwitchSpy).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('button').textContent.trim()).toBe('KILL SWITCH');
  });
});
