import { ElementRef, Component, DestroyRef, effect, inject, viewChild } from '@angular/core';
import { createChart, LineSeries, type IChartApi, type ISeriesApi, type UTCTimestamp } from 'lightweight-charts';
import { MonitoringStore } from '../../core/monitoring.store';

@Component({
  selector: 'app-equity-chart',
  standalone: false,
  templateUrl: './equity-chart.html',
})
export class EquityChart {
  private readonly store = inject(MonitoringStore);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('chartHost');
  private chart: IChartApi | undefined;
  private series: ISeriesApi<'Line'> | undefined;
  private added = 0;

  constructor() {
    effect(() => {
      const host = this.host().nativeElement;
      const values = this.store.equitySeries();
      if (!this.chart) this.createChart(host);
      if (!this.series) return;
      for (let index = this.added; index < values.length; index += 1) {
        const value = values[index];
        if (value !== undefined) this.series.update({ time: Math.floor(Date.now() / 1000 + index) as UTCTimestamp, value });
      }
      this.added = values.length;
    });
    this.destroyRef.onDestroy(() => this.chart?.remove());
  }

  private createChart(host: HTMLDivElement): void {
    this.chart = createChart(host, { layout: { background: { color: 'transparent' }, textColor: '#8b949e' }, grid: { vertLines: { color: '#1b2330' }, horzLines: { color: '#1b2330' } }, rightPriceScale: { borderColor: '#1b2330' }, timeScale: { borderColor: '#1b2330', timeVisible: true } });
    this.series = this.chart.addSeries(LineSeries, { color: '#3fb950', lineWidth: 2 });
    const resizeObserver = new ResizeObserver(() => this.chart?.resize(host.clientWidth, host.clientHeight));
    resizeObserver.observe(host);
    this.destroyRef.onDestroy(() => resizeObserver.disconnect());
  }
}
