import { computed, Injectable, signal } from '@angular/core';

export type SystemStatus = 'running' | 'halted';
export type SignalSide = 'BUY' | 'SELL';

export interface SystemAccount {
  readonly id: string;
  readonly name: string;
  readonly asset: string;
  readonly status: SystemStatus;
  readonly lastSignal: number;
  readonly pnl: number;
}

export interface SignalEvent {
  readonly id: number;
  readonly ts: number;
  readonly system: string;
  readonly asset: string;
  readonly side: SignalSide;
  readonly size: number;
  readonly price: number;
}

export interface Stats {
  readonly signalsToday: number;
  readonly avgLatency: number;
  readonly equity: number;
  readonly equityHistory: readonly number[];
}

const now = Date.now();

const seedSystems: readonly SystemAccount[] = [
  { id: 'atlas', name: 'Atlas-ETH', asset: 'ETH/USD', status: 'running', lastSignal: now - 42_000, pnl: 18_420.55 },
  { id: 'hermes', name: 'Hermes-BTC', asset: 'BTC/USD', status: 'running', lastSignal: now - 116_000, pnl: 9_872.2 },
  { id: 'nyx', name: 'Nyx-SOL', asset: 'SOL/USD', status: 'running', lastSignal: now - 188_000, pnl: -2_140.75 },
  { id: 'orion', name: 'Orion-GOLD', asset: 'XAU/USD', status: 'running', lastSignal: now - 256_000, pnl: 6_748.1 },
  { id: 'pegasus', name: 'Pegasus-AAPL', asset: 'AAPL', status: 'running', lastSignal: now - 322_000, pnl: 12_305.8 },
  { id: 'phoenix', name: 'Phoenix-NQ', asset: 'NQ1!', status: 'running', lastSignal: now - 407_000, pnl: 4_112.35 },
  { id: 'selene', name: 'Selene-EUR', asset: 'EUR/USD', status: 'running', lastSignal: now - 491_000, pnl: -856.4 },
  { id: 'icarus', name: 'Icarus-TSLA', asset: 'TSLA', status: 'running', lastSignal: now - 584_000, pnl: 7_948.72 },
  { id: 'ceres', name: 'Ceres-CORN', asset: 'ZC1!', status: 'running', lastSignal: now - 690_000, pnl: 1_506.9 },
  { id: 'titan', name: 'Titan-UST', asset: 'UST10Y', status: 'halted', lastSignal: now - 812_000, pnl: -3_284.15 }
];

@Injectable({ providedIn: 'root' })
export class MonitoringStore {
  private readonly _systems = signal<SystemAccount[]>([...seedSystems]);
  private readonly _signals = signal<SignalEvent[]>([]);
  private readonly _signalsToday = signal(3_847);
  private readonly _latency = signal(12);
  private readonly _equity = signal(1_000_000);
  private readonly _equityHistory = signal<number[]>([]);
  private _lastSignalId = 0;

  readonly systems = this._systems.asReadonly();
  readonly signalsToday = this._signalsToday.asReadonly();
  readonly latency = this._latency.asReadonly();
  readonly equity = this._equity.asReadonly();

  readonly totalSystems = computed(() => this._systems().length);
  readonly onlineCount = computed(() => this._systems().filter((system) => system.status === 'running').length);
  readonly feed = computed(() => [...this._signals()].reverse().slice(0, 60));
  readonly equitySeries = this._equityHistory.asReadonly();

  setSystems(systems: readonly SystemAccount[]): void {
    this._systems.set([...systems]);
  }

  setStats(stats: Stats): void {
    this._signalsToday.set(stats.signalsToday);
    this._latency.set(stats.avgLatency);
    this._equity.set(stats.equity);
    this._equityHistory.set([...stats.equityHistory]);
  }

  appendSignals(signals: readonly SignalEvent[]): void {
    this._signals.set([...signals]);
    this._lastSignalId = signals.reduce((maxId, signalEvent) => Math.max(maxId, signalEvent.id), 0);
  }

  appendSignal(signalEvent: SignalEvent): void {
    if (signalEvent.id <= this._lastSignalId) return;
    this._lastSignalId = signalEvent.id;
    this._signals.update((signals) => [...signals.slice(-199), signalEvent]);
    this._systems.update((systems) => systems.map((system) =>
      system.id === signalEvent.system
        ? { ...system, lastSignal: signalEvent.ts }
        : system
    ));
  }

  setSystemStatus(id: string, status: SystemStatus): void {
    this._systems.update((systems) => systems.map((system) =>
      system.id === id ? { ...system, status } : system
    ));
  }

}
