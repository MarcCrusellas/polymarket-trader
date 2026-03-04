"""
Model 1: Price Trajectory Predictor
XGBoost — predicts price at +15, +30, +60 min horizons.
Calibration key finding: ECE-optimised beats accuracy-optimised.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
import xgboost as xgb
from sklearn.calibration import CalibratedClassifierCV


MODEL_PATH = Path(__file__).parent / "artifacts" / "price_trajectory.ubj"


class PriceTrajectoryPredictor:
    """Predicts future price at 15/30/60 minute horizons."""

    HORIZONS = [15, 30, 60]  # minutes

    def __init__(self) -> None:
        self._models: dict[int, xgb.XGBRegressor] = {}

    def build_features(self, price_history: np.ndarray) -> np.ndarray:
        """
        Features from recent price history (last N ticks):
        - last price, 5/15/30-min EWMA, momentum, volatility, spread proxy
        """
        if len(price_history) < 30:
            raise ValueError("Need at least 30 ticks of history")

        last = price_history[-1]
        ewma5  = np.average(price_history[-5:],  weights=np.exp(np.linspace(0, 1, 5)))
        ewma15 = np.average(price_history[-15:], weights=np.exp(np.linspace(0, 1, 15)))
        ewma30 = np.average(price_history[-30:], weights=np.exp(np.linspace(0, 1, 30)))
        momentum  = last - price_history[-10]
        volatility = np.std(price_history[-15:])

        return np.array([last, ewma5, ewma15, ewma30, momentum, volatility])

    def train(
        self,
        X: np.ndarray,
        y_dict: dict[int, np.ndarray],
        **xgb_kwargs,
    ) -> None:
        """Train one regressor per horizon."""
        params = dict(n_estimators=300, max_depth=6, learning_rate=0.05, subsample=0.8)
        params.update(xgb_kwargs)
        for horizon in self.HORIZONS:
            model = xgb.XGBRegressor(**params)
            model.fit(X, y_dict[horizon])
            self._models[horizon] = model

    def predict(self, features: np.ndarray) -> dict[int, float]:
        """Return predicted price per horizon."""
        return {
            h: float(m.predict(features.reshape(1, -1))[0])
            for h, m in self._models.items()
        }

    def save(self) -> None:
        MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
        for h, m in self._models.items():
            m.save_model(MODEL_PATH.parent / f"price_trajectory_{h}m.ubj")

    def load(self) -> None:
        for h in self.HORIZONS:
            m = xgb.XGBRegressor()
            m.load_model(MODEL_PATH.parent / f"price_trajectory_{h}m.ubj")
            self._models[h] = m
