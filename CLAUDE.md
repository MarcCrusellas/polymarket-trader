# Polymarket Live Sports Trading System

## Project Overview
A system that trades Polymarket sports markets during live events by detecting price momentum, entering positions on favorites, and exiting on take-profit or stop-loss triggers.

**Strategy:** Buy favorites at ~70¢ during live events, sell at 95¢ (take-profit) or cut at 30¢ (stop-loss). Trade price movement during matches, not resolution.

## Architecture: 3 Layers
1. **DATA** — Polymarket WebSocket → Redis (prices), Sports APIs → Redis (events), Historical → DuckDB
2. **BRAIN** — Rust signal generator + Python ML models (XGBoost, LightGBM, PyTorch) via Redis pub/sub
3. **EXECUTION** — Rust order manager → Polymarket CLOB + Angular 21 dashboard

## Tech Stack

### Rust (hot path — sub-ms latency)
- tokio (async runtime), tungstenite (WebSocket), ethers (Polygon)
- rust_decimal (no floats for money), serde/serde_json, redis, tracing
- Location: `rust-engine/crates/{engine-core, polymarket-client, risk-manager, ws-feed}`

### Python (ML + data pipeline)
- polymarket-apis, py-clob-client (Polymarket SDK — don't rewrite)
- torch, xgboost, lightgbm, scikit-learn, optuna
- polars (not pandas), duckdb, redis[hiredis], orjson, httpx
- Location: `python-brain/{models, data, services}`

### Angular 21 (dashboard — zoneless, signals-first)
- Zoneless by default (no zone.js)
- signal(), computed(), effect(), linkedSignal() as primary state
- inject() at field level — no constructor injection
- Signal Forms: `import { form, FormField, required, min } from '@angular/forms/signals'`
- toSignal() to bridge RxJS Observable → Angular Signal
- @for/@if/@empty control flow (not *ngFor/*ngIf)
- Standalone components only (no NgModules)
- Vitest (default test runner in v21)
- Tailwind (bundled in ng new)
- ngx-echarts for real-time charts
- Location: `dashboard/src/app/{core/services, features, shared}`

### Infrastructure
- Redis 7 (price stream + IPC, <1ms pub/sub on localhost)
- DuckDB (embedded, backtesting queries)
- Docker Compose: redis, prometheus, grafana
- Location: `infra/docker-compose.yml`

## Key Angular 21 Patterns
- WebSocketService: Socket.IO → Observable → toSignal() → components read signals
- All components: standalone, OnPush, inject(), computed()
- Strategy config: Signal Forms with form() + schema validation
- Kill switch: signal(false) for confirm state, ws.killSwitch() on confirm

## ML Models
1. **Price Trajectory Predictor** — XGBoost, predicts price in 15/30/60min
2. **Entry Signal Classifier** — Calibrated LightGBM, optimized on ECE not accuracy
3. **Exit Optimizer** — Logistic regression, adjusts take-profit dynamically

All retrain nightly. Key finding: calibration > accuracy (Walsh & Joshi 2024, +34.69% ROI vs -35.17%).

## Data Flow (live match)
1. Polymarket WS → Rust (<1ms)
2. Rust checks SL/TP → exit if hit (<5ms)
3. Else publish to Redis → Python ML inference (5-20ms)
4. Signal → Redis → Rust pre-flight checks → CLOB order (~200ms)
5. Angular dashboard updates via Socket.IO → toSignal() (~16ms, zoneless)

Total: ~230ms. Bottleneck is Polygon block time (~2s), not our code.

## Project Structure
```
polymarket-trader/
├── rust-engine/crates/{engine-core, polymarket-client, risk-manager, ws-feed}
├── python-brain/{models, data, services}
├── dashboard/        (Angular 21)
├── infra/            (docker-compose, grafana dashboards)
├── backtest/         (notebooks, results)
└── CLAUDE.md         (this file)
```

## Build Phases
- Phase 1 (W1-2): Python data pipeline + DuckDB + backtester
- Phase 2 (W2-4): ML models + calibration optimization
- Phase 3 (W3-5): Rust engine + WebSocket + Redis
- Phase 4 (W5-6): Integration + Angular 21 dashboard + paper trading
- Phase 5 (W6+): Paper trade 2 weeks → live with minimum sizes

## Safety Rules
- Kill switch in dashboard (cancels all orders)
- Max daily loss hard-stop in Rust
- Max position size per market
- Paper trading mode (simulated orders)
- Limit orders only (never market orders)
- Latency monitoring with Prometheus alerts

## Dev Environment
- OS: Windows
- Dev path: C:\001-DEV\polymarket-trader
- Package managers: cargo (Rust), uv (Python), npm (Angular)
- Always use `pip install --break-system-packages` if not in venv