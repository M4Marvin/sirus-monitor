# sirus-monitor-ngmodule

An NgModule-based version of the live trading-systems dashboard. It uses the same monitoring features with classic Angular module architecture and `standalone: false` components.

The app is intentionally kept close to the standalone build so the two Angular application styles can be compared without changing the dashboard itself.

## Run

```bash
npm install
npm start
```

It serves on http://localhost:4200 by default. The root Docker Compose setup assigns it a separate host port.
