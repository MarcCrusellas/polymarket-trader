# Backtest

Jupyter notebooks and results for strategy validation.

## Structure
- `notebooks/` — exploration & strategy development
- `results/` — saved backtest runs (CSV + JSON summaries)

## Key finding (Walsh & Joshi 2024 reference)
Calibrated model: +34.69% ROI vs uncalibrated: −35.17% ROI.
Use ECE as primary metric, not accuracy.

## Running
```bash
cd backtest
jupyter lab
```
