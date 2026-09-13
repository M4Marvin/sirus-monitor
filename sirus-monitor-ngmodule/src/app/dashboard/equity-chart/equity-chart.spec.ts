import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EquityChart } from './equity-chart';
import { MonitoringStore } from '../../core/monitoring.store';

const mocks = vi.hoisted(() => {
  const update = vi.fn();
  const setData = vi.fn();
  const remove = vi.fn();
  const addSeries = vi.fn(() => ({ update, setData }));
  const createChart = vi.fn((_container: unknown, _options?: Record<string, unknown>) => ({ addSeries, remove }));
  return { update, setData, remove, addSeries, createChart };
});

vi.mock('lightweight-charts', () => ({
  createChart: mocks.createChart,
  LineSeries: 'LineSeries',
}));

// jsdom does not ship ResizeObserver; the legacy implementation needs it.
class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub);

const FIXED_NOW = 1_700_000_000_000;
const START = Math.floor(FIXED_NOW / 1000);

describe('EquityChart', () => {
  let fixture: ComponentFixture<EquityChart>;
  let store: MonitoringStore;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(Date, 'now').mockReturnValue(FIXED_NOW);
    TestBed.configureTestingModule({ declarations: [EquityChart] });
    fixture = TestBed.createComponent(EquityChart);
    store = TestBed.inject(MonitoringStore);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates the chart once with autoSize and feeds history at start+index', async () => {
    store.setStats({ signalsToday: 1, avgLatency: 1, equity: 1_000_000, equityHistory: [1_000_000, 1_010_000] });
    await fixture.whenStable();

    expect(mocks.createChart).toHaveBeenCalledTimes(1);
    expect(mocks.createChart.mock.calls[0]?.[1]).toMatchObject({ autoSize: true });
    expect(mocks.addSeries).toHaveBeenCalledTimes(1);
    expect(mocks.update).toHaveBeenCalledTimes(2);
    expect(mocks.update).toHaveBeenNthCalledWith(1, { time: START, value: 1_000_000 });
    expect(mocks.update).toHaveBeenNthCalledWith(2, { time: START + 1, value: 1_010_000 });
    expect(mocks.setData).not.toHaveBeenCalled();
  });

  it('formats x-axis and crosshair in local time', () => {
    const options = mocks.createChart.mock.calls[0]?.[1] as {
      localization?: { timeFormatter?: (time: number) => string };
      timeScale?: { tickMarkFormatter?: (time: number) => string };
    };
    const timeFormatter = options?.localization?.timeFormatter;
    const tickMarkFormatter = options?.timeScale?.tickMarkFormatter;
    expect(typeof timeFormatter).toBe('function');
    expect(typeof tickMarkFormatter).toBe('function');

    const ts = START + 42;
    const expected = new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    expect(timeFormatter?.(ts)).toBe(expected);
    expect(tickMarkFormatter?.(ts)).toBe(expected);
    expect(timeFormatter?.(ts)).toMatch(/^\d{2}:\d{2}$/);
  });

  it('feeds live ticks with the signal event timestamp', async () => {
    store.setStats({ signalsToday: 1, avgLatency: 1, equity: 1_000_000, equityHistory: [1_000_000] });
    await fixture.whenStable();

    store.appendSignal({ id: 1, ts: START + 42, system: 'atlas', asset: 'ETH/USD', side: 'BUY', size: 1, price: 2_500 });
    store.setStats({ signalsToday: 2, avgLatency: 1, equity: 1_010_000, equityHistory: [1_000_000, 1_010_000] });
    await fixture.whenStable();

    expect(mocks.update).toHaveBeenCalledTimes(2);
    expect(mocks.update).toHaveBeenNthCalledWith(1, { time: START, value: 1_000_000 });
    expect(mocks.update).toHaveBeenNthCalledWith(2, { time: START + 42, value: 1_010_000 });
  });

  it('does not recreate the chart when the series grows', async () => {
    store.setStats({ signalsToday: 1, avgLatency: 1, equity: 1_000_000, equityHistory: [1_000_000] });
    await fixture.whenStable();
    store.setStats({ signalsToday: 2, avgLatency: 1, equity: 1_010_000, equityHistory: [1_000_000, 1_010_000] });
    await fixture.whenStable();

    expect(mocks.createChart).toHaveBeenCalledTimes(1);
    expect(mocks.addSeries).toHaveBeenCalledTimes(1);
  });

  it('removes the chart on destroy', async () => {
    store.setStats({ signalsToday: 1, avgLatency: 1, equity: 1_000_000, equityHistory: [1_000_000] });
    await fixture.whenStable();

    fixture.destroy();

    expect(mocks.remove).toHaveBeenCalledTimes(1);
  });
});