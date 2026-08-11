import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MonitoringApiService } from '../../core/monitoring-api.service';
import { MonitoringStore } from '../../core/monitoring.store';

@Component({
  selector: 'app-signal-feed',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './signal-feed.html',
})
export class SignalFeed {
  readonly store = inject(MonitoringStore);
  readonly api = inject(MonitoringApiService);

  systemName(id: string): string {
    return this.store.systems().find((system) => system.id === id)?.name ?? id;
  }
}
