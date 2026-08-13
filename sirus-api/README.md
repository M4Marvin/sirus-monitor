# sirus-api

Express 5 and TypeScript service that supplies market-monitoring snapshots and a Server-Sent Events stream to the dashboards.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/health` | Service health and connected-client count |
| GET | `/api/systems` | Current system accounts |
| GET | `/api/stats` | Current totals and equity history |
| GET | `/api/signals?limit=60` | Recent signals, capped at 200 |
| GET | `/api/events` | Live SSE stream |

The event stream sends `signal`, `status`, and `stats` events. Comments are sent as a heartbeat every 15 seconds.

## Run

```bash
npm install
npm start
```

The server listens on `http://127.0.0.1:4000` (or the value of `PORT` when supplied).

## Docker

```bash
docker compose up --build
```

Run that command from the repository root. It starts this service alongside both dashboards.
