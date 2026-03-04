use rust_decimal::Decimal;
use thiserror::Error;
use tracing::warn;

#[derive(Debug, Error)]
pub enum RiskError {
    #[error("daily loss limit reached: realized={realized}, limit={limit}")]
    DailyLossLimitReached { realized: Decimal, limit: Decimal },
    #[error("position size {size} exceeds max {max}")]
    PositionTooLarge { size: Decimal, max: Decimal },
    #[error("kill switch active")]
    KillSwitchActive,
}

pub struct RiskManager {
    pub max_daily_loss: Decimal,
    pub max_position_size: Decimal,
    daily_realized_loss: Decimal,
    kill_switch: bool,
}

impl RiskManager {
    pub fn new(max_daily_loss: Decimal, max_position_size: Decimal) -> Self {
        Self {
            max_daily_loss,
            max_position_size,
            daily_realized_loss: Decimal::ZERO,
            kill_switch: false,
        }
    }

    /// Pre-flight check before sending any order.
    pub fn check_order(&self, size_usdc: Decimal) -> Result<(), RiskError> {
        if self.kill_switch {
            return Err(RiskError::KillSwitchActive);
        }
        if self.daily_realized_loss >= self.max_daily_loss {
            return Err(RiskError::DailyLossLimitReached {
                realized: self.daily_realized_loss,
                limit: self.max_daily_loss,
            });
        }
        if size_usdc > self.max_position_size {
            return Err(RiskError::PositionTooLarge {
                size: size_usdc,
                max: self.max_position_size,
            });
        }
        Ok(())
    }

    /// Record a realized P&L update (negative = loss).
    pub fn record_pnl(&mut self, pnl: Decimal) {
        if pnl < Decimal::ZERO {
            self.daily_realized_loss -= pnl; // accumulate losses as positive
        }
        if self.daily_realized_loss >= self.max_daily_loss {
            warn!("Daily loss limit HIT — blocking new orders");
        }
    }

    pub fn activate_kill_switch(&mut self) {
        warn!("KILL SWITCH ACTIVATED");
        self.kill_switch = true;
    }

    pub fn reset_daily(&mut self) {
        self.daily_realized_loss = Decimal::ZERO;
    }
}
