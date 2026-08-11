import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { Dashboard } from './dashboard';
import { EquityChart } from './equity-chart/equity-chart';
import { SignalFeed } from './signal-feed/signal-feed';
import { StatHeader } from './stat-header/stat-header';
import { SystemsTable } from './systems-table/systems-table';

@NgModule({
  declarations: [Dashboard, StatHeader, SystemsTable, SignalFeed, EquityChart],
  imports: [CommonModule],
  exports: [Dashboard]
})
export class DashboardModule {}
