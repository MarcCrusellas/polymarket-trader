use anyhow::Result;
use reqwest::Client;
use tracing::debug;

use crate::types::Market;

pub struct GammaClient {
    http: Client,
    base_url: String,
}

impl GammaClient {
    pub fn new(base_url: impl Into<String>) -> Self {
        Self {
            http: Client::new(),
            base_url: base_url.into(),
        }
    }

    pub async fn get_active_sports_markets(&self) -> Result<Vec<Market>> {
        let url = format!("{}/markets?active=true&closed=false&tag=sports", self.base_url);
        debug!(%url, "fetching sports markets");
        let markets: Vec<Market> = self.http.get(&url).send().await?.json().await?;
        Ok(markets)
    }

    pub async fn get_market(&self, condition_id: &str) -> Result<Market> {
        let url = format!("{}/markets/{}", self.base_url, condition_id);
        let market: Market = self.http.get(&url).send().await?.json().await?;
        Ok(market)
    }
}
