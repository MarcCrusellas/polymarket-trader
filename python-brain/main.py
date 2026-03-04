"""
Entry point for the Python brain process.
Connects to Redis, runs ML inference on price ticks, emits signals.
"""

import asyncio
import os
from decimal import Decimal

from services.redis_bridge import RedisBridge, PriceTick, TradingSignal
from models.entry_signal import EntrySignalClassifier
from models.exit_optimizer import ExitOptimizer
from models.price_trajectory import PriceTrajectoryPredictor


REDIS_URL = os.getenv("REDIS_URL", "redis://127.0.0.1:6379")

# Lazy-load models; they must be pre-trained and saved before this runs.
entry_clf: EntrySignalClassifier | None = None
exit_opt: ExitOptimizer | None = None
traj_pred: PriceTrajectoryPredictor | None = None


def load_models() -> None:
    global entry_clf, exit_opt, traj_pred
    try:
        entry_clf = EntrySignalClassifier()
        entry_clf.load()
        exit_opt = ExitOptimizer()
        exit_opt.load()
        traj_pred = PriceTrajectoryPredictor()
        traj_pred.load()
        print("[brain] models loaded")
    except Exception as e:
        print(f"[brain] models not found ({e}), running in rule-based fallback mode")


async def infer(tick: PriceTick) -> TradingSignal:
    """Rule-based fallback (Phase 1). ML replaces this in Phase 2."""
    price = float(tick.price)
    if 0.60 <= price <= 0.80:
        return TradingSignal(
            token_id=tick.token_id,
            action="enter",
            confidence=0.5,
            predicted_price_15m=None,
        )
    return TradingSignal(token_id=tick.token_id, action="hold", confidence=0.0)


async def main() -> None:
    load_models()
    bridge = RedisBridge(REDIS_URL)
    await bridge.connect()
    print(f"[brain] connected to {REDIS_URL}")
    try:
        await bridge.run(infer)
    finally:
        await bridge.close()


if __name__ == "__main__":
    asyncio.run(main())
