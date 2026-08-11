import type { SystemAccount } from './types.js';

const now = Date.now();

export const seedSystems: SystemAccount[] = [
  { id: 'atlas', name: 'Atlas-ETH', asset: 'ETH/USD', status: 'running', lastSignal: now - 42_000, pnl: 18_420.55 },
  { id: 'hermes', name: 'Hermes-BTC', asset: 'BTC/USD', status: 'running', lastSignal: now - 116_000, pnl: 9_872.2 },
  { id: 'nyx', name: 'Nyx-SOL', asset: 'SOL/USD', status: 'running', lastSignal: now - 188_000, pnl: -2_140.75 },
  { id: 'orion', name: 'Orion-GOLD', asset: 'XAU/USD', status: 'running', lastSignal: now - 256_000, pnl: 6_748.1 },
  { id: 'pegasus', name: 'Pegasus-AAPL', asset: 'AAPL', status: 'running', lastSignal: now - 322_000, pnl: 12_305.8 },
  { id: 'phoenix', name: 'Phoenix-NQ', asset: 'NQ1!', status: 'running', lastSignal: now - 407_000, pnl: 4_112.35 },
  { id: 'selene', name: 'Selene-EUR', asset: 'EUR/USD', status: 'running', lastSignal: now - 491_000, pnl: -856.4 },
  { id: 'icarus', name: 'Icarus-TSLA', asset: 'TSLA', status: 'running', lastSignal: now - 584_000, pnl: 7_948.72 },
  { id: 'ceres', name: 'Ceres-CORN', asset: 'ZC1!', status: 'running', lastSignal: now - 690_000, pnl: 1_506.9 },
  { id: 'titan', name: 'Titan-UST', asset: 'UST10Y', status: 'halted', lastSignal: now - 812_000, pnl: -3_284.15 }
];

export const basePrices: Readonly<Record<string, number>> = {
  atlas: 3_420.18,
  hermes: 67_845.42,
  nyx: 184.72,
  orion: 2_338.5,
  pegasus: 214.64,
  phoenix: 21_384.25,
  selene: 1.0842,
  icarus: 248.91,
  ceres: 468.75,
  titan: 98.42
};
