import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MonitoringStore } from '../../core/monitoring.store';

@Component({
  selector: 'app-stat-header',
  imports: [CurrencyPipe, DecimalPipe],
  templateUrl: './stat-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatHeader {
  readonly store = inject(MonitoringStore);
}
