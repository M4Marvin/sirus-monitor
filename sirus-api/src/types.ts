export type SystemStatus = 'running' | 'halted';
export type SignalSide = 'BUY' | 'SELL';

export interface SystemAccount {
  id: string;
  name: string;
  asset: string;
  status: SystemStatus;
  lastSignal: number;
  pnl: number;
}

export interface SignalEvent {
  id: number;
  ts: number;
  system: string;
  asset: string;
  side: SignalSide;
  size: number;
  price: number;
}

export interface Stats {
  signalsToday: number;
  avgLatency: number;
  equity: number;
  equityHistory: number[];
}
