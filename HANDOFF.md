# Handoff — Sirus dual-Angular demo stack

Two identical trading-monitor dashboards proving pre/post-NgModule Angular
on the same codebase: `sirus-monitor/` (standalone) vs
`sirus-monitor-ngmodule/` (NgModule). One Express API feeds both.

## Run it (VPS)

```bash
docker-compose up --build -d
```

| Service | URL |
|---|---|
| API | http://HOST:4000 (`/api/health`) |
| Standalone demo | http://HOST:4250 |
| NgModule demo | http://HOST:4251 |

## Env vars

| Var | Where | Default | Purpose |
|---|---|---|---|
| `SIRUS_API_URL` | both dashboards | `http://127.0.0.1:4000` | API base URL baked into `config.js` at container start |
| `CORS_ORIGINS` | api | `http://127.0.0.1:4250,http://127.0.0.1:4251,http://localhost:4250,http://localhost:4251` | Allowed browser origins |
| `HOST` / `PORT` | api | `0.0.0.0` via compose / `4000` | Bind address / port |

Example against a LAN/VPS host:

```bash
SIRUS_API_URL=http://192.168.1.10:4000 \
CORS_ORIGINS=http://192.168.1.10:4250,http://192.168.1.10:4251 \
docker-compose up --build -d
```

## What's verified

- `ng test`: 23/23 green in both apps (`monitoring.store`, `monitoring-api.service`, `equity-chart` specs)
- `ng build --configuration production`: green, `strictTemplates` on, budgets 250kB warn / 500kB error (initial lands ~290kB warn-only)
- Lighthouse (prod compose): :4250 perf 95 / a11y 100 / BP 100; :4251 perf 80 / a11y 100 / BP 100 (gap is chart CLS — NgModule components can't use `@defer`, so no skeleton placeholder; known, accepted)
- Prod curl suite: gzip, CSP + security headers, `/healthz`, `config.js`, CORS allow/deny, SSE stream — all green, zero browser console errors

## Still yours

1. **DNS + TLS**: point records at the VPS, terminate TLS in front (Caddy or nginx on 80/443 → proxy to 4250/4251/4000). No TLS in compose by design.
2. **Firewall**: expose only 80/443 (+22); keep 4000/4250/4251 on localhost and proxy to them.
3. If API and dashboards end up on different public origins, extend `CORS_ORIGINS` accordingly.
4. `docker-compose.yml` pins no restart failures beyond `unless-stopped` on api — add your own backup/log-rotation if you care.

## Layout

- `sirus-api/` — Express 5 mock-market API (SSE `/api/events` + REST snapshot)
- `sirus-monitor/` — standalone demo (`bootstrapApplication`, `loadComponent`, `@defer` chart)
- `sirus-monitor-ngmodule/` — NgModule demo (`bootstrapModule`, `loadChildren` + `forChild`, `standalone: false`)
- `docker-compose.yml`, `README.md` — orchestration + quickstart
