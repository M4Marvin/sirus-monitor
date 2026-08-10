import { MonitoringStore, type SignalEvent, type Stats, type SystemAccount } from './monitoring.store';

describe('MonitoringStore', () => {
  it('seeds the fleet with ten systems and nine running accounts', () => {
    const store = new MonitoringStore();

    expect(store.totalSystems()).toBe(10);
    expect(store.onlineCount()).toBe(9);
  });

  it('appends a signal and updates the matching system', () => {
    const store = new MonitoringStore();
    const signal: SignalEvent = { id: 1, ts: 123_456, system: 'atlas', asset: 'ETH/USD', side: 'BUY', size: 1.5, price: 2_500 };

    store.appendSignal(signal);

    expect(store.feed()).toEqual([signal]);
    expect(store.systems().find((system) => system.id === 'atlas')?.lastSignal).toBe(123_456);
  });

  it('deduplicates a signal id', () => {
    const store = new MonitoringStore();
    const signal: SignalEvent = { id: 4, ts: 10, system: 'atlas', asset: 'ETH/USD', side: 'BUY', size: 1, price: 2_500 };

    store.appendSignal(signal);
    store.appendSignal({ ...signal, ts: 20 });

    expect(store.feed()).toEqual([signal]);
  });

  it('keeps the signal buffer at two hundred entries', () => {
    const store = new MonitoringStore();
    const signals: SignalEvent[] = Array.from({ length: 210 }, (_, index) => ({
      id: index + 1,
      ts: index,
      system: 'atlas',
      asset: 'ETH/USD',
      side: 'BUY',
      size: 1,
      price: 2_500,
    }));

    signals.forEach((signal) => store.appendSignal(signal));

    expect(store.feed()).toHaveLength(60);
    expect(store.feed()[0]?.id).toBe(210);
    expect(store.feed()[59]?.id).toBe(151);
  });

  it('replaces the signal buffer and uses it as the dedupe baseline', () => {
    const store = new MonitoringStore();
    const oldSignal: SignalEvent = { id: 8, ts: 8, system: 'atlas', asset: 'ETH/USD', side: 'SELL', size: 1, price: 2_400 };

    store.appendSignals([oldSignal]);
    store.appendSignal({ ...oldSignal, ts: 9 });

    expect(store.feed()).toEqual([oldSignal]);
  });

  it('replaces the fleet when systems arrive from a snapshot', () => {
    const store = new MonitoringStore();
    const systems: SystemAccount[] = [
      { id: 'new-1', name: 'New One', asset: 'BTC/USD', status: 'running', lastSignal: 1, pnl: 10 },
      { id: 'new-2', name: 'New Two', asset: 'SOL/USD', status: 'halted', lastSignal: 2, pnl: -5 },
    ];

    store.setSystems(systems);

    expect(store.totalSystems()).toBe(2);
    expect(store.onlineCount()).toBe(1);
    expect(store.systems()).toEqual(systems);
  });

  it('syncs summary statistics and the equity series', () => {
    const store = new MonitoringStore();
    const stats: Stats = { signalsToday: 99, avgLatency: 7, equity: 1_025_000, equityHistory: [1_000_000, 1_010_000, 1_025_000] };

    store.setStats(stats);

    expect(store.signalsToday()).toBe(99);
    expect(store.latency()).toBe(7);
    expect(store.equity()).toBe(1_025_000);
    expect(store.equitySeries()).toEqual([1_000_000, 1_010_000, 1_025_000]);
  });

  it('presents the newest sixty signals first', () => {
    const store = new MonitoringStore();
    const signals: SignalEvent[] = [
      { id: 1, ts: 1, system: 'atlas', asset: 'ETH/USD', side: 'BUY', size: 1, price: 1 },
      { id: 2, ts: 2, system: 'atlas', asset: 'ETH/USD', side: 'SELL', size: 2, price: 2 },
    ];

    store.appendSignals(signals);

    expect(store.feed()).toEqual([signals[1], signals[0]]);
  });
});
