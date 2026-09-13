import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MonitoringStore } from '../../core/monitoring.store';

@Component({
  selector: 'app-systems-table',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './systems-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SystemsTable {
  readonly store = inject(MonitoringStore);
}
