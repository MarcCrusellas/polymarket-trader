use chrono::{DateTime, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Position {
    pub id: Uuid,
    pub market_id: String,
    pub token_id: String,
    pub entry_price: Decimal,
    pub size: Decimal,
    pub take_profit: Decimal,
    pub stop_loss: Decimal,
    pub opened_at: DateTime<Utc>,
    pub side: Side,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum Side {
    Yes,
    No,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PriceTick {
    pub market_id: String,
    pub token_id: String,
    pub price: Decimal,
    pub timestamp: DateTime<Utc>,
}

impl Position {
    pub fn should_take_profit(&self, current_price: Decimal) -> bool {
        current_price >= self.take_profit
    }

    pub fn should_stop_loss(&self, current_price: Decimal) -> bool {
        current_price <= self.stop_loss
    }
}
