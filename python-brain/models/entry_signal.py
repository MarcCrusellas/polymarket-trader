"""
Model 2: Entry Signal Classifier
Calibrated LightGBM — optimised on ECE (Expected Calibration Error) not accuracy.
Returns P(price reaches take-profit before stop-loss).
"""

from __future__ import annotations

from pathlib import Path

import lightgbm as lgb
import numpy as np
from sklearn.calibration import CalibratedClassifierCV
from sklearn.isotonic import IsotonicRegression


MODEL_PATH = Path(__file__).parent / "artifacts" / "entry_signal.txt"
CALIBRATOR_PATH = Path(__file__).parent / "artifacts" / "entry_calibrator.npy"


class EntrySignalClassifier:
    """
    Binary classifier: will this position hit TP before SL?
    Key: use isotonic calibration → minimise ECE, not log-loss.
    """

    CONFIDENCE_THRESHOLD = 0.60  # minimum to generate Enter signal

    def __init__(self) -> None:
        self._model: lgb.LGBMClassifier | None = None
        self._calibrator: IsotonicRegression | None = None

    def train(self, X: np.ndarray, y: np.ndarray) -> None:
        self._model = lgb.LGBMClassifier(
            n_estimators=500,
            max_depth=6,
            learning_rate=0.03,
            num_leaves=63,
            subsample=0.8,
            colsample_bytree=0.8,
        )
        self._model.fit(X, y)
        # Calibrate with isotonic regression
        raw_probs = self._model.predict_proba(X)[:, 1]
        self._calibrator = IsotonicRegression(out_of_bounds="clip")
        self._calibrator.fit(raw_probs, y)

    def predict_proba(self, features: np.ndarray) -> float:
        """Return calibrated P(TP hit)."""
        assert self._model and self._calibrator
        raw = self._model.predict_proba(features.reshape(1, -1))[0, 1]
        return float(self._calibrator.predict([raw])[0])

    def should_enter(self, features: np.ndarray) -> tuple[bool, float]:
        prob = self.predict_proba(features)
        return prob >= self.CONFIDENCE_THRESHOLD, prob

    def save(self) -> None:
        MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
        self._model.booster_.save_model(str(MODEL_PATH))
        np.save(CALIBRATOR_PATH, self._calibrator.__dict__, allow_pickle=True)

    def load(self) -> None:
        self._model = lgb.LGBMClassifier()
        self._model._Booster = lgb.Booster(model_file=str(MODEL_PATH))
        cal_data = np.load(CALIBRATOR_PATH, allow_pickle=True).item()
        self._calibrator = IsotonicRegression(out_of_bounds="clip")
        self._calibrator.__dict__.update(cal_data)
