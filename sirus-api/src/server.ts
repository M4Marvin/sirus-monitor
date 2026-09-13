import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { MarketSimulator } from './market-simulator.js';

const DEFAULT_CORS_ORIGINS =
  'http://127.0.0.1:4250,http://127.0.0.1:4251,http://localhost:4250,http://localhost:4251';

const rawCorsOrigins = process.env.CORS_ORIGINS?.trim() ?? '';
const corsOrigins = (rawCorsOrigins.length > 0 ? rawCorsOrigins : DEFAULT_CORS_ORIGINS)
  .split(',')
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);
const allowedOrigins = new Set(corsOrigins);

const app = express();
const simulator = new MarketSimulator();
const startedAt = Date.now();
let shuttingDown = false;

app.use(
  cors({
    origin(origin, callback) {
      if (origin === undefined || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    }
  })
);

app.get('/api/health', (_request: Request, response: Response) => {
  if (shuttingDown) {
    response.status(503).json({ ok: false });
    return;
  }
  response.json({ ok: true, uptimeSec: Math.floor((Date.now() - startedAt) / 1_000), clients: simulator.clientCount() });
});

app.get('/api/systems', (_request: Request, response: Response) => {
  response.json({ systems: simulator.getSystems() });
});

app.get('/api/stats', (_request: Request, response: Response) => {
  response.json(simulator.getStats());
});

app.get('/api/signals', (request: Request, response: Response) => {
  const rawLimit = request.query.limit;
  const parsedLimit = typeof rawLimit === 'string' ? Number.parseInt(rawLimit, 10) : 60;
  const limit = Number.isFinite(parsedLimit) ? Math.min(200, Math.max(0, parsedLimit)) : 60;
  response.json({ signals: simulator.getSignals(limit) });
});

app.get('/api/events', (request: Request, response: Response) => {
  response.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  response.flushHeaders();
  response.write(': connected\n\n');
  simulator.subscribe(response);
  response.write(`event: stats\ndata: ${JSON.stringify(simulator.getStats())}\n\n`);

  const heartbeat = setInterval(() => response.write(': ping\n\n'), 15_000);
  request.on('close', () => {
    clearInterval(heartbeat);
    simulator.unsubscribe(response);
  });
});

app.use((_request: Request, response: Response) => {
  response.status(404).json({ error: 'Not found' });
});

const port = Number.parseInt(process.env.PORT ?? '4000', 10);
const host = process.env.HOST ?? '127.0.0.1';
simulator.start();
const server = app.listen(port, host, () => {
  console.log(`sirus-api listening on http://${host}:${port}`);
});

function shutdown(signal: NodeJS.Signals): void {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received, shutting down`);
  simulator.stop();
  simulator.closeAllClients();
  server.close(() => {
    console.log('sirus-api stopped');
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 5_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
