import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MonitoringApiService } from '../core/monitoring-api.service';
import { MonitoringStore } from '../core/monitoring.store';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  protected readonly api = inject(MonitoringApiService);
  protected readonly store = inject(MonitoringStore);

  constructor() {
    this.api.connect();
  }
}
