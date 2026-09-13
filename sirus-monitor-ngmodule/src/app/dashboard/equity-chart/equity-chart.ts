import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, inject, viewChild } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { createChart, LineSeries, type IChartApi, type ISeriesApi, type Time, type UTCTimestamp } from 'lightweight-charts';
import { MonitoringStore } from '../../core/monitoring.store';

function formatLocalTime(time: Time): string {
  if (typeof time !== 'number') return '';
  return new Date(time * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

let lastEquityTickLabel = '';

function formatEquityTick(time: Time): string {
  const label = formatLocalTime(time);
  const duplicate = label === lastEquityTickLabel;
  lastEquityTickLabel = label;
  return duplicate ? '' : label;
}

@Component({
  selector: 'app-equity-chart',
  standalone: false,
  templateUrl: './equity-chart.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EquityChart implements AfterViewInit, OnDestroy {
  private readonly store = inject(MonitoringStore);
  private readonly host = viewChild<ElementRef<HTMLDivElement>>('chartHost');
  private readonly equity$ = toObservable(this.store.equitySeries);
  private chart: IChartApi | undefined;
  private series: ISeriesApi<'Line'> | undefined;
  private readonly start = Math.floor(Date.now() / 1000);
  private initialCount = 0;
  private initialized = false;
  private added = 0;
  private subscription: { unsubscribe(): void } | undefined;

  ngAfterViewInit(): void {
    const host = this.host()?.nativeElement;
    if (!host) return;
    this.chart = createChart(host, { autoSize: true, layout: { background: { color: 'transparent' }, textColor: '#8b949e' }, grid: { vertLines: { color: '#1b2330' }, horzLines: { color: '#1b2330' } }, rightPriceScale: { borderColor: '#1b2330', minimumWidth: 76 }, timeScale: { borderColor: '#1b2330', timeVisible: true, tickMarkFormatter: formatEquityTick }, localization: { timeFormatter: formatLocalTime } });
    this.series = this.chart.addSeries(LineSeries, { color: '#3fb950', lineWidth: 2 });
    this.subscription = this.equity$.subscribe((values) => this.feedHistory(values));
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.chart?.remove();
    this.chart = undefined;
  }

  private feedHistory(values: readonly number[]): void {
    if (!this.series) return;
    if (!this.initialized && values.length > 0) {
      this.initialized = true;
      this.initialCount = values.length;
    }
    const latestTs = this.store.feed()[0]?.ts;
    for (let index = this.added; index < values.length; index += 1) {
      const value = values[index];
      if (value === undefined) continue;
      const time = index < this.initialCount ? this.start + index : latestTs;
      if (time === undefined) continue;
      this.series.update({ time: time as UTCTimestamp, value });
    }
    this.added = values.length;
  }
}