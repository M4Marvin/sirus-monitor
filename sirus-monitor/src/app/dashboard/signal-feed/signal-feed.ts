import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MonitoringApiService } from '../../core/monitoring-api.service';
import { MonitoringStore } from '../../core/monitoring.store';

@Component({
  selector: 'app-signal-feed',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './signal-feed.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignalFeed {
  readonly store = inject(MonitoringStore);
  readonly api = inject(MonitoringApiService);

  systemName(id: string): string {
    return this.store.systemNameById().get(id) ?? id;
  }
}
