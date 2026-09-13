import type { Response } from 'express';
import { basePrices, seedSystems } from './seed.js';
import type { SignalEvent, Stats, SystemAccount, SystemStatus } from './types.js';

type StatusEvent = { id: string; status: SystemStatus };

export class MarketSimulator {
  private readonly systems: SystemAccount[] = seedSystems.map((system) => ({ ...system }));
  private readonly signals: SignalEvent[] = [];
  private readonly clients = new Set<Response>();
  private signalsToday = 3_847;
  private avgLatency = 12;
  private equity = 1_000_000;
  private equityHistory = this.createEquityHistory();
  private nextId = 1;
  private timeoutId: ReturnType<typeof setTimeout> | undefined;
  private started = false;

  start(): void {
    if (this.started) return;
    this.started = true;
    this.scheduleNext();
  }

  stop(): void {
    if (this.timeoutId !== undefined) clearTimeout(this.timeoutId);
    this.timeoutId = undefined;
    this.started = false;
  }

  subscribe(response: Response): void {
    this.clients.add(response);
    response.on('close', () => this.unsubscribe(response));
  }

  unsubscribe(response: Response): void {
    this.clients.delete(response);
  }

  closeAllClients(): void {
    for (const client of this.clients) client.end();
    this.clients.clear();
  }

  clientCount(): number {
    return this.clients.size;
  }

  getSystems(): SystemAccount[] {
    return this.systems.map((system) => ({ ...system }));
  }

  getSignals(limit: number): SignalEvent[] {
    return this.signals.slice(-limit).map((signal) => ({ ...signal }));
  }

  getStats(): Stats {
    return {
      signalsToday: this.signalsToday,
      avgLatency: this.avgLatency,
      equity: this.equity,
      equityHistory: [...this.equityHistory]
    };
  }

  private scheduleNext(): void {
    this.timeoutId = setTimeout(() => {
      this.tick();
      if (this.started) this.scheduleNext();
    }, 1_000 + Math.random() * 1_000);
  }

  private tick(): void {
    const running = this.systems.filter((system) => system.status === 'running');
    const system = this.randomItem(running);
    if (system !== undefined) {
      const signal = this.createSignal(system);
      this.signals.push(signal);
      if (this.signals.length > 200) this.signals.shift();
      this.signalsToday += 1;
      system.lastSignal = signal.ts;
      this.avgLatency = Math.round(8 + Math.random() * 14);
      this.equity += (Math.random() - 0.43) * Math.max(20, signal.size * 18);
      this.equity = Math.round(this.equity * 100) / 100;
      this.equityHistory = [...this.equityHistory, this.equity].slice(-120);
      this.broadcast('signal', signal);
    }

    this.broadcast('stats', this.getStats());
    if (Math.random() < 0.02) this.toggleRandomSystem();
  }

  private createSignal(system: SystemAccount): SignalEvent {
    const base = basePrices[system.id] ?? 100;
    const price = base * (1 + (Math.random() - 0.5) * 0.03);
    return {
      id: this.nextId++,
      ts: Date.now(),
      system: system.id,
      asset: system.asset,
      side: Math.random() > 0.5 ? 'BUY' : 'SELL',
      size: Number((0.5 + Math.random() * 4.5).toFixed(2)),
      price: Number(price.toFixed(2))
    };
  }

  private toggleRandomSystem(): void {
    const system = this.randomItem(this.systems);
    if (system === undefined) return;
    system.status = system.status === 'running' ? 'halted' : 'running';
    this.broadcast('status', { id: system.id, status: system.status });
  }

  private createEquityHistory(): number[] {
    const history: number[] = [];
    let value = 1_000_000;
    for (let index = 0; index < 60; index += 1) {
      value += (Math.random() - 0.45) * 1_100;
      history.push(Math.round(value * 100) / 100);
    }
    return history;
  }

  private randomItem<T>(items: readonly T[]): T | undefined {
    return items[Math.floor(Math.random() * items.length)];
  }

  private broadcast(event: string, payload: SignalEvent | Stats | StatusEvent): void {
    const message = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of this.clients) client.write(message);
  }
}
