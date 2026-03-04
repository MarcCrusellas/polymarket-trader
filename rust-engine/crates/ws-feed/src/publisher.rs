use anyhow::Result;
use chrono::{DateTime, Utc};
use redis::AsyncCommands;
use rust_decimal::Decimal;
use serde_json::json;
use tracing::debug;

pub struct RedisPublisher {
    conn: redis::aio::ConnectionManager,
}

impl RedisPublisher {
    pub async fn new(redis_url: &str) -> Result<Self> {
        let client = redis::Client::open(redis_url)?;
        let conn = redis::aio::ConnectionManager::new(client).await?;
        Ok(Self { conn })
    }

    /// Publish a price tick to Redis pub/sub channel `prices:{token_id}`.
    pub async fn publish_tick(
        &self,
        token_id: &str,
        price: Decimal,
        timestamp: DateTime<Utc>,
    ) -> Result<()> {
        let channel = format!("prices:{token_id}");
        let payload = json!({
            "token_id": token_id,
            "price": price.to_string(),
            "ts": timestamp.timestamp_millis(),
        })
        .to_string();
        debug!(%channel, %price, "publishing tick");
        let mut conn = self.conn.clone();
        conn.publish::<_, _, ()>(&channel, &payload).await?;
        Ok(())
    }
}
