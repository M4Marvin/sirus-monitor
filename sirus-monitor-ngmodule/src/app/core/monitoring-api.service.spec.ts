import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { getApiUrl } from '../../environments/environment';
import { MonitoringApiService } from './monitoring-api.service';

import { MonitoringStore } from './monitoring.store';

class MockEventSource {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 2;
  static instances: MockEventSource[] = [];

  readonly url: string;
  readyState = MockEventSource.CONNECTING;
  onopen: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;

  constructor(url: string) {
    this.url = url;
    MockEventSource.instances.push(this);
  }

  addEventListener(_type: string, _listener: EventListener): void {
    // SSE data listeners are not exercised by these specs.
  }

  close(): void {
    this.readyState = MockEventSource.CLOSED;
  }
}

describe('MonitoringApiService', () => {
  let service: MonitoringApiService;
  let store: MonitoringStore;
  let http: HttpTestingController;

  beforeEach(() => {
    MockEventSource.instances = [];
    vi.stubGlobal('EventSource', MockEventSource);
    TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
    service = TestBed.inject(MonitoringApiService);
    store = TestBed.inject(MonitoringStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.unstubAllGlobals();
  });

  function flushSnapshot(): void {
    http.expectOne(`${getApiUrl()}/systems`).flush({ systems: [] });
    http.expectOne(`${getApiUrl()}/stats`).flush({ signalsToday: 0, avgLatency: 0, equity: 0, equityHistory: [] });
    http.expectOne(`${getApiUrl()}/signals?limit=60`).flush({ signals: [] });
  }

  it('opens a single EventSource when connect() is called twice', () => {
    service.connect();
    service.connect();

    expect(MockEventSource.instances).toHaveLength(1);
    flushSnapshot();
  });

  it('does not refire the snapshot on onopen when connected', () => {
    service.connect();
    const eventSource = MockEventSource.instances[0];

    // onopen fires while the initial snapshot is still in flight.
    eventSource.onopen?.(new Event('open'));
    flushSnapshot();
    expect(service.connection()).toBe('connected');

    // onopen fires again once already connected.
    eventSource.onopen?.(new Event('open'));
    http.verify();
    expect(service.connection()).toBe('connected');
  });

  it('retry() re-runs the snapshot and reconnects only when the stream is closed', () => {
    service.connect();
    flushSnapshot();
    const eventSource = MockEventSource.instances[0];

    // Stream still open: retry keeps the same EventSource and re-runs the snapshot.
    service.retry();
    expect(MockEventSource.instances).toHaveLength(1);
    flushSnapshot();

    // Stream closed: retry reconnects and re-runs the snapshot.
    eventSource.onerror?.(new Event('error'));
    eventSource.close();
    service.retry();
    expect(MockEventSource.instances).toHaveLength(2);
    flushSnapshot();
    expect(service.connection()).toBe('connected');
  });

  it('flips connection() to disconnected when the SSE stream errors', () => {
    service.connect();
    flushSnapshot();
    expect(service.connection()).toBe('connected');

    MockEventSource.instances[0].onerror?.(new Event('error'));

    expect(service.connection()).toBe('disconnected');
  });

  it('(e) snapshot failure sets error()===true and retry() clears and reloads', () => {
    service.connect();

    http.expectOne(`${getApiUrl()}/systems`).flush({ systems: [] });
    http.expectOne(`${getApiUrl()}/stats`).flush({ signalsToday: 0, avgLatency: 0, equity: 0, equityHistory: [] });
    http.expectOne(`${getApiUrl()}/signals?limit=60`).flush('snapshot failed', { status: 500, statusText: 'Server Error' });

    expect(store.error()).toBe(true);
    expect(service.connection()).toBe('disconnected');

    service.retry();

    expect(store.error()).toBe(false);
    expect(store.loading()).toBe(true);
    flushSnapshot();
    expect(store.error()).toBe(false);
    expect(store.loading()).toBe(false);
    expect(service.connection()).toBe('connected');
  });
});