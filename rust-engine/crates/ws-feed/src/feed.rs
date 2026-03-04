use anyhow::Result;
use chrono::Utc;
use futures_util::StreamExt;
use rust_decimal::Decimal;
use serde::Deserialize;
use std::str::FromStr;
use tokio::sync::mpsc;
use tokio_tungstenite::connect_async;
use tracing::{error, info};

use crate::publisher::RedisPublisher;

/// Raw WebSocket message from Polymarket price feed.
#[derive(Debug, Deserialize)]
struct WsMessage {
    #[serde(rename = "type")]
    msg_type: String,
    asset_id: Option<String>,
    price: Option<String>,
}

pub struct PolymarketFeed {
    ws_url: String,
    publisher: RedisPublisher,
}

impl PolymarketFeed {
    pub fn new(ws_url: impl Into<String>, publisher: RedisPublisher) -> Self {
        Self {
            ws_url: ws_url.into(),
            publisher,
        }
    }

    /// Connect and stream price ticks. Reconnects on disconnect.
    pub async fn run(self) -> Result<()> {
        loop {
            if let Err(e) = self.connect_once().await {
                error!("WS feed error: {e}. Reconnecting in 2s…");
                tokio::time::sleep(std::time::Duration::from_secs(2)).await;
            }
        }
    }

    async fn connect_once(&self) -> Result<()> {
        info!(url = %self.ws_url, "Connecting to Polymarket WS feed");
        let (ws, _) = connect_async(&self.ws_url).await?;
        let (_, mut read) = ws.split();

        while let Some(msg) = read.next().await {
            let msg = msg?;
            if let tokio_tungstenite::tungstenite::Message::Text(text) = msg {
                if let Ok(tick) = serde_json::from_str::<WsMessage>(&text) {
                    if tick.msg_type == "price_change" {
                        if let (Some(asset_id), Some(price_str)) = (tick.asset_id, tick.price) {
                            if let Ok(price) = Decimal::from_str(&price_str) {
                                self.publisher.publish_tick(&asset_id, price, Utc::now()).await?;
                            }
                        }
                    }
                }
            }
        }
        Ok(())
    }
}
