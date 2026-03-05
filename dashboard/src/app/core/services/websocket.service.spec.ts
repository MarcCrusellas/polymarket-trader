import { TestBed } from '@angular/core/testing';
import { provideExperimentalZonelessChangeDetection } from '@angular/core';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { WebSocketService, EngineStatus } from './websocket.service';

// Mock socket.io-client before importing the service.
// The mock captures event handlers so we can trigger them in tests.
const handlers: Record<string, (data: unknown) => void> = {};
const mockSocket = {
  on: vi.fn((event: string, cb: (data: unknown) => void) => {
    handlers[event] = cb;
  }),
  emit: vi.fn(),
  disconnect: vi.fn(),
};

vi.mock('socket.io-client', () => ({
  io: vi.fn(() => mockSocket),
}));

function triggerSocketEvent(event: string, data: unknown): void {
  handlers[event]?.(data);
}

describe('WebSocketService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.keys(handlers).forEach(k => delete handlers[k]);
    TestBed.configureTestingModule({
      providers: [
        provideExperimentalZonelessChangeDetection(),
        WebSocketService,
      ],
    });
  });

  it('latestStatus signal starts as undefined', () => {
    const service = TestBed.inject(WebSocketService);
    expect(service.latestStatus()).toBeUndefined();
  });

  it('latestStatus signal updates when status event is received', () => {
    const service = TestBed.inject(WebSocketService);
    const status: EngineStatus = {
      paperMode: true,
      dailyPnl: 42.5,
      openPositions: 2,
      killSwitchActive: false,
    };
    // Subscribe to trigger the Observable (toSignal needs a subscriber)
    service.status$.subscribe();
    triggerSocketEvent('status', status);
    expect(service.latestStatus()).toEqual(status);
  });

  it('latestPrice signal updates when price event is received', () => {
    const service = TestBed.inject(WebSocketService);
    const tick = { tokenId: 'abc', price: 0.72, tsMs: Date.now() };
    service.prices$.subscribe();
    triggerSocketEvent('price', tick);
    expect(service.latestPrice()).toEqual(tick);
  });

  it('killSwitch emits kill_switch event on socket', () => {
    const service = TestBed.inject(WebSocketService);
    service.killSwitch();
    expect(mockSocket.emit).toHaveBeenCalledWith('kill_switch');
  });

  it('disconnects socket on destroy', () => {
    const service = TestBed.inject(WebSocketService);
    service.ngOnDestroy();
    expect(mockSocket.disconnect).toHaveBeenCalledOnce();
  });
});
