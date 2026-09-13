import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MonitoringStore } from '../../core/monitoring.store';

@Component({
  selector: 'app-systems-table',
  standalone: false,
  templateUrl: './systems-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SystemsTable {
  readonly store = inject(MonitoringStore);
}
