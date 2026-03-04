use anyhow::Result;
use reqwest::Client;
use tracing::{info, warn};

use crate::types::{OrderRequest, OrderResponse};

pub struct ClobClient {
    http: Client,
    base_url: String,
    paper_mode: bool,
}

impl ClobClient {
    pub fn new(base_url: impl Into<String>, paper_mode: bool) -> Self {
        Self {
            http: Client::new(),
            base_url: base_url.into(),
            paper_mode,
        }
    }

    pub async fn place_limit_order(&self, order: &OrderRequest) -> Result<OrderResponse> {
        if self.paper_mode {
            warn!("[PAPER] Would place {:?} {} @ {}", order.side, order.size, order.price);
            return Ok(OrderResponse {
                order_id: uuid::Uuid::new_v4().to_string(),
                status: "paper".into(),
            });
        }

        info!("Placing limit order {:?} {} @ {}", order.side, order.size, order.price);
        // TODO Phase 3: sign EIP-712 message with ethers, POST to CLOB
        let url = format!("{}/order", self.base_url);
        let resp: OrderResponse = self.http.post(&url).json(order).send().await?.json().await?;
        Ok(resp)
    }

    pub async fn cancel_order(&self, order_id: &str) -> Result<()> {
        if self.paper_mode {
            warn!("[PAPER] Would cancel order {}", order_id);
            return Ok(());
        }
        let url = format!("{}/order/{}", self.base_url, order_id);
        self.http.delete(&url).send().await?;
        Ok(())
    }
}
