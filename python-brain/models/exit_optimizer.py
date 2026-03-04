"""
Model 3: Exit Optimizer
Logistic regression — adjusts take-profit dynamically based on live match state.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
import joblib


MODEL_PATH = Path(__file__).parent / "artifacts" / "exit_optimizer.joblib"


class ExitOptimizer:
    """
    Predicts optimal exit point given current position state + live features.
    Returns adjusted take-profit price.
    """

    DEFAULT_TP = 0.95
    DEFAULT_SL = 0.30

    def __init__(self) -> None:
        self._model: LogisticRegression | None = None
        self._scaler: StandardScaler | None = None

    def build_features(
        self,
        entry_price: float,
        current_price: float,
        time_in_position_min: float,
        match_minute: int,
        score_diff: int,
    ) -> np.ndarray:
        return np.array([
            entry_price,
            current_price,
            current_price - entry_price,  # unrealized P&L proxy
            time_in_position_min,
            match_minute,
            score_diff,
            float(score_diff > 0),         # is favorite winning?
        ])

    def train(self, X: np.ndarray, y: np.ndarray) -> None:
        self._scaler = StandardScaler()
        X_scaled = self._scaler.fit_transform(X)
        self._model = LogisticRegression(max_iter=1000, C=0.5)
        self._model.fit(X_scaled, y)

    def recommend_exit(self, features: np.ndarray) -> float:
        """Return recommended take-profit price (default if model not trained)."""
        if self._model is None:
            return self.DEFAULT_TP
        X_scaled = self._scaler.transform(features.reshape(1, -1))
        prob_early_exit = self._model.predict_proba(X_scaled)[0, 1]
        # Tighten TP when probability of reversal is high
        tp = self.DEFAULT_TP - (prob_early_exit * 0.10)
        return max(tp, 0.80)  # never exit below 0.80

    def save(self) -> None:
        MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump({"model": self._model, "scaler": self._scaler}, MODEL_PATH)

    def load(self) -> None:
        bundle = joblib.load(MODEL_PATH)
        self._model = bundle["model"]
        self._scaler = bundle["scaler"]
