use anyhow::{Context, Result};
use rust_decimal::Decimal;
use serde::Deserialize;
use std::str::FromStr;

#[derive(Debug, Deserialize)]
pub struct Config {
    pub redis_url: String,
    pub polymarket_api_url: String,
    pub clob_url: String,
    /// Private key hex for signing Polygon txs
    pub private_key: String,
    /// Max loss per day in USDC (hard stop)
    pub max_daily_loss_usdc: Decimal,
    /// Max single position size in USDC
    pub max_position_usdc: Decimal,
    /// Paper trading — no real orders
    pub paper_mode: bool,
}

impl Config {
    pub fn from_env() -> Result<Self> {
        Ok(Self {
            redis_url: env("REDIS_URL").unwrap_or_else(|_| "redis://127.0.0.1:6379".into()),
            polymarket_api_url: env("POLYMARKET_API_URL")
                .unwrap_or_else(|_| "https://gamma-api.polymarket.com".into()),
            clob_url: env("CLOB_URL")
                .unwrap_or_else(|_| "https://clob.polymarket.com".into()),
            private_key: env("PRIVATE_KEY").context("PRIVATE_KEY required")?,
            max_daily_loss_usdc: Decimal::from_str(
                &env("MAX_DAILY_LOSS_USDC").unwrap_or_else(|_| "500".into()),
            )?,
            max_position_usdc: Decimal::from_str(
                &env("MAX_POSITION_USDC").unwrap_or_else(|_| "100".into()),
            )?,
            paper_mode: env("PAPER_MODE")
                .map(|v| v == "true" || v == "1")
                .unwrap_or(true),
        })
    }
}

fn env(key: &str) -> Result<String> {
    std::env::var(key).map_err(|_| anyhow::anyhow!("missing env var: {key}"))
}
