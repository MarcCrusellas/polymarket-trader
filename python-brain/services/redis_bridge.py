"""
Redis pub/sub bridge: subscribes to price ticks, runs ML inference,
publishes trading signals back.
"""

from __future__ import annotations

import asyncio
import orjson
from dataclasses import dataclass
from decimal import Decimal

import redis.asyncio as aioredis
from redis.asyncio.client import PubSub


PRICE_PATTERN = "prices:*"
SIGNAL_CHANNEL = "signals"


@dataclass
class PriceTick:
    token_id: str
    price: Decimal
    ts_ms: int


@dataclass
class TradingSignal:
    token_id: str
    action: str  # "enter" | "exit" | "hold"
    confidence: float
    predicted_price_15m: float | None = None


class RedisBridge:
    def __init__(self, redis_url: str = "redis://127.0.0.1:6379") -> None:
        self._url = redis_url
        self._client: aioredis.Redis | None = None

    async def connect(self) -> None:
        self._client = await aioredis.from_url(self._url, decode_responses=True)

    async def run(self, inference_fn) -> None:
        """Subscribe to price ticks, call inference_fn, publish signals."""
        assert self._client, "call connect() first"
        pubsub: PubSub = self._client.pubsub()
        await pubsub.psubscribe(PRICE_PATTERN)
        print(f"[bridge] subscribed to {PRICE_PATTERN}")

        async for message in pubsub.listen():
            if message["type"] != "pmessage":
                continue
            try:
                data = orjson.loads(message["data"])
                tick = PriceTick(
                    token_id=data["token_id"],
                    price=Decimal(data["price"]),
                    ts_ms=data["ts"],
                )
                signal: TradingSignal = await inference_fn(tick)
                if signal.action != "hold":
                    payload = orjson.dumps(
                        {
                            "token_id": signal.token_id,
                            "action": signal.action,
                            "confidence": signal.confidence,
                            "predicted_price_15m": signal.predicted_price_15m,
                        }
                    ).decode()
                    await self._client.publish(SIGNAL_CHANNEL, payload)
            except Exception as exc:
                print(f"[bridge] error processing tick: {exc}")

    async def close(self) -> None:
        if self._client:
            await self._client.aclose()
