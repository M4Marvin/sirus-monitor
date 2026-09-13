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

@Injectable({ providedIn: 'root' })
export class MonitoringStore {
  private readonly _systems = signal<SystemAccount[]>([]);
  private readonly _signals = signal<SignalEvent[]>([]);
  private readonly _signalsToday = signal(0);
  private readonly _latency = signal(0);
  private readonly _equity = signal(0);
  private readonly _equityHistory = signal<number[]>([]);
  private readonly _loading = signal(true);
  private readonly _error = signal(false);
  private readonly _lastUpdated = signal(0);
  private _lastSignalId = 0;

  readonly systems = this._systems.asReadonly();
  readonly signalsToday = this._signalsToday.asReadonly();
  readonly latency = this._latency.asReadonly();
  readonly equity = this._equity.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly lastUpdated = this._lastUpdated.asReadonly();

  readonly totalSystems = computed(() => this._systems().length);
  readonly deployedAccounts = computed(() => this._systems().length);
  readonly onlineCount = computed(() => this._systems().filter((system) => system.status === 'running').length);
  readonly systemNameById = computed(() => new Map(this._systems().map((s) => [s.id, s.name])));
  readonly feed = computed(() => [...this._signals()].reverse().slice(0, 60));
  readonly equitySeries = this._equityHistory.asReadonly();
  readonly equityChangePct = computed(() => {
    const history = this._equityHistory();
    if (history.length < 2) return 0;
    const first = history[0];
    const last = history[history.length - 1];
    if (first === 0) return 0;
    return (last / first - 1) * 100;
  });

  setSystems(systems: readonly SystemAccount[]): void {
    this._systems.set([...systems]);
    this._loading.set(false);
  }

  setStats(stats: Stats): void {
    this._signalsToday.set(stats.signalsToday);
    this._latency.set(stats.avgLatency);
    this._equity.set(stats.equity);
    this._equityHistory.set([...stats.equityHistory]);
    this._loading.set(false);
    this._lastUpdated.set(Date.now());
  }

  appendSignals(signals: readonly SignalEvent[]): void {
    this._signals.set([...signals]);
    this._lastSignalId = signals.reduce((maxId, signalEvent) => Math.max(maxId, signalEvent.id), 0);
    this._loading.set(false);
    this._lastUpdated.set(Date.now());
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
    this._lastUpdated.set(Date.now());
  }

  setSystemStatus(id: string, status: SystemStatus): void {
    this._systems.update((systems) => systems.map((system) =>
      system.id === id ? { ...system, status } : system
    ));
  }

  setError(value: boolean): void {
    this._error.set(value);
  }

  setLoading(value: boolean): void {
    this._loading.set(value);
  }
}
