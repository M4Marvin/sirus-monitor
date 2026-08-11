import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { MarketSimulator } from './market-simulator.js';

const app = express();
const simulator = new MarketSimulator();
const startedAt = Date.now();

app.use(cors({ origin: '*' }));

app.get('/api/health', (_request: Request, response: Response) => {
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
app.listen(port, host, () => {
  console.log(`sirus-api listening on http://${host}:${port}`);
});
