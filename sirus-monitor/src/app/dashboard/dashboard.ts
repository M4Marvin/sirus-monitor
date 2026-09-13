import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MonitoringApiService } from '../core/monitoring-api.service';
import { MonitoringStore } from '../core/monitoring.store';
import { EquityChart } from './equity-chart/equity-chart';
import { SignalFeed } from './signal-feed/signal-feed';
import { StatHeader } from './stat-header/stat-header';
import { SystemsTable } from './systems-table/systems-table';

@Component({
  selector: 'app-dashboard',
  imports: [StatHeader, SystemsTable, SignalFeed, EquityChart, DatePipe],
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
