import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MonitoringStore } from '../../core/monitoring.store';

@Component({
  selector: 'app-systems-table',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './systems-table.html',
})
export class SystemsTable {
  readonly store = inject(MonitoringStore);
}
