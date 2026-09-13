import { HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { getApiUrl } from '../../environments/environment';
import { MonitoringStore, type SignalEvent, type Stats, type SystemAccount, type SystemStatus } from './monitoring.store';

interface SystemsResponse {
  readonly systems: SystemAccount[];
}

interface SignalsResponse {
  readonly signals: SignalEvent[];
}

interface StatusEvent {
  readonly id: string;
  readonly status: SystemStatus;
}

@Injectable({ providedIn: 'root' })
export class MonitoringApiService {
  private readonly store = inject(MonitoringStore);
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private eventSource: EventSource | undefined;
  private snapshotInFlight = false;

  readonly connection = signal<'connecting' | 'connected' | 'disconnected'>('connecting');

  constructor() {
    this.destroyRef.onDestroy(() => this.eventSource?.close());
  }

  connect(): void {
    if (this.eventSource) return;
    this.openEventSource();
  }

  retry(): void {
    this.store.setError(false);
    this.store.setLoading(true);
    this.connection.set('connecting');
    if (this.eventSource && this.eventSource.readyState !== EventSource.CLOSED) {
      this.snapshot();
      return;
    }
    this.eventSource?.close();
    this.eventSource = undefined;
    this.openEventSource();
  }

  private openEventSource(): void {
    this.snapshot();
    this.eventSource = new EventSource(`${getApiUrl()}/events`);
    this.eventSource.onopen = () => {
      if (this.connection() === 'connected') return;
      this.connection.set('connected');
      this.snapshot();
    };
    this.eventSource.onerror = () => this.connection.set('disconnected');
    this.eventSource.addEventListener('signal', (event) => {
      if (!(event instanceof MessageEvent)) return;
      const signalEvent = JSON.parse(event.data) as SignalEvent;
      this.store.appendSignal(signalEvent);
    });
    this.eventSource.addEventListener('status', (event) => {
      if (!(event instanceof MessageEvent)) return;
      const statusEvent = JSON.parse(event.data) as StatusEvent;
      this.store.setSystemStatus(statusEvent.id, statusEvent.status);
    });
    this.eventSource.addEventListener('stats', (event) => {
      if (!(event instanceof MessageEvent)) return;
      const stats = JSON.parse(event.data) as Stats;
      this.store.setStats(stats);
    });
  }

  private snapshot(): void {
    if (this.snapshotInFlight) return;
    this.snapshotInFlight = true;
    forkJoin({
      systems: this.http.get<SystemsResponse>(`${getApiUrl()}/systems`),
      stats: this.http.get<Stats>(`${getApiUrl()}/stats`),
      signals: this.http.get<SignalsResponse>(`${getApiUrl()}/signals?limit=60`)
    }).subscribe({
      next: ({ systems, stats, signals }) => {
        this.snapshotInFlight = false;
        this.store.setSystems(systems.systems);
        this.store.setStats(stats);
        this.store.appendSignals(signals.signals);
        this.store.setError(false);
        this.connection.set('connected');
      },
      error: () => {
        this.snapshotInFlight = false;
        this.store.setError(true);
        this.store.setLoading(false);
        this.connection.set('disconnected');
      }
    });
  }
}
