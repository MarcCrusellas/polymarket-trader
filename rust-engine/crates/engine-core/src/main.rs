use anyhow::Result;
use tracing::info;
use tracing_subscriber::EnvFilter;

mod config;
mod signals;
mod state;

#[tokio::main]
async fn main() -> Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::from_default_env())
        .init();

    info!("Polymarket trading engine starting");

    let cfg = config::Config::from_env()?;
    info!(?cfg.redis_url, "Config loaded");

    // TODO Phase 3: wire ws-feed → signal loop → risk-manager → clob order
    Ok(())
}
