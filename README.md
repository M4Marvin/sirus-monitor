# angular-proj

Live trading-systems monitoring stack: an Express 5 + TypeScript API feeding two Angular dashboards (a Signals/zoneless standalone build and a classic NgModule build).

## Quickstart

```bash
docker compose up --build -d
```

Compose builds and starts the API first, then the dashboards once the API reports healthy.

| Service | URL |
| --- | --- |
| API | http://127.0.0.1:4000 |
| Standalone dashboard | http://127.0.0.1:4250 |
| NgModule dashboard | http://127.0.0.1:4251 |

Stop everything with:

```bash
docker compose down
```

## API URL override

The dashboards read their API base URL from `SIRUS_API_URL` at container start (injected into `config.js` by the entrypoint). By default they point at `http://127.0.0.1:4000`. To point them elsewhere:

```bash
SIRUS_API_URL=https://api.example.com docker compose up --build -d
```

The API also honors `CORS_ORIGINS` (comma-separated) to allow browser access from other origins; it defaults to the two dashboard ports.

## Services

- `sirus-api` — Express 5 + TypeScript API on port 4000, healthcheck on `/api/health`.
- `sirus-monitor` — standalone (Signals, zoneless) Angular dashboard on port 4250.
- `sirus-monitor-ngmodule` — NgModule Angular dashboard on port 4251.