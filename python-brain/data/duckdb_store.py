"""
DuckDB store for historical price data and backtesting queries.
"""

from __future__ import annotations

from pathlib import Path
from typing import TYPE_CHECKING

import duckdb
import polars as pl

if TYPE_CHECKING:
    from datetime import datetime

DB_PATH = Path(__file__).parent.parent / "data" / "polymarket.duckdb"


class DuckDBStore:
    def __init__(self, db_path: Path = DB_PATH) -> None:
        db_path.parent.mkdir(parents=True, exist_ok=True)
        self._con = duckdb.connect(str(db_path))
        self._init_schema()

    def _init_schema(self) -> None:
        self._con.execute("""
            CREATE TABLE IF NOT EXISTS price_ticks (
                token_id    VARCHAR NOT NULL,
                market_id   VARCHAR,
                price       DECIMAL(10, 6) NOT NULL,
                ts          TIMESTAMPTZ NOT NULL,
                PRIMARY KEY (token_id, ts)
            );

            CREATE TABLE IF NOT EXISTS trades (
                id          VARCHAR PRIMARY KEY,
                market_id   VARCHAR NOT NULL,
                token_id    VARCHAR NOT NULL,
                side        VARCHAR NOT NULL,
                entry_price DECIMAL(10, 6) NOT NULL,
                exit_price  DECIMAL(10, 6),
                size_usdc   DECIMAL(10, 2) NOT NULL,
                pnl_usdc    DECIMAL(10, 4),
                opened_at   TIMESTAMPTZ NOT NULL,
                closed_at   TIMESTAMPTZ,
                exit_reason VARCHAR
            );
        """)

    def insert_ticks(self, df: pl.DataFrame) -> None:
        """Bulk insert price ticks from a Polars DataFrame."""
        self._con.execute(
            "INSERT OR IGNORE INTO price_ticks SELECT * FROM df"
        )

    def query_ticks(
        self, token_id: str, start: datetime, end: datetime
    ) -> pl.DataFrame:
        return self._con.execute(
            "SELECT * FROM price_ticks WHERE token_id=? AND ts BETWEEN ? AND ? ORDER BY ts",
            [token_id, start, end],
        ).pl()

    def insert_trade(self, trade: dict) -> None:
        self._con.execute("""
            INSERT INTO trades VALUES (
                :id, :market_id, :token_id, :side, :entry_price, :exit_price,
                :size_usdc, :pnl_usdc, :opened_at, :closed_at, :exit_reason
            )
        """, trade)

    def backtest_summary(self) -> pl.DataFrame:
        return self._con.execute("""
            SELECT
                COUNT(*)                            AS trades,
                SUM(pnl_usdc)                       AS total_pnl,
                AVG(pnl_usdc)                       AS avg_pnl,
                SUM(CASE WHEN pnl_usdc > 0 THEN 1 ELSE 0 END) * 100.0 / COUNT(*) AS win_pct
            FROM trades
            WHERE closed_at IS NOT NULL
        """).pl()

    def close(self) -> None:
        self._con.close()
