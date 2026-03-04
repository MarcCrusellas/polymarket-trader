use crate::state::{Position, PriceTick, Side};
use rust_decimal::Decimal;
use std::str::FromStr;

/// Canonical strategy thresholds (override via config later)
pub const ENTRY_MIN: Decimal = rust_decimal_macros::dec!(0.60);
pub const ENTRY_MAX: Decimal = rust_decimal_macros::dec!(0.80);
pub const TAKE_PROFIT: Decimal = rust_decimal_macros::dec!(0.95);
pub const STOP_LOSS: Decimal = rust_decimal_macros::dec!(0.30);

#[derive(Debug)]
pub enum Signal {
    Enter { tick: PriceTick },
    Exit { position_id: uuid::Uuid, reason: ExitReason },
    Hold,
}

#[derive(Debug)]
pub enum ExitReason {
    TakeProfit,
    StopLoss,
}

/// Evaluate a price tick against open positions and entry conditions.
pub fn evaluate(tick: &PriceTick, open_positions: &[Position]) -> Signal {
    // Check exits first (< 5ms path per CLAUDE.md)
    for pos in open_positions {
        if pos.token_id != tick.token_id {
            continue;
        }
        if pos.should_take_profit(tick.price) {
            return Signal::Exit {
                position_id: pos.id,
                reason: ExitReason::TakeProfit,
            };
        }
        if pos.should_stop_loss(tick.price) {
            return Signal::Exit {
                position_id: pos.id,
                reason: ExitReason::StopLoss,
            };
        }
    }

    // Entry: price in buy zone, no existing position for this token
    let already_in = open_positions.iter().any(|p| p.token_id == tick.token_id);
    if !already_in && tick.price >= ENTRY_MIN && tick.price <= ENTRY_MAX {
        return Signal::Enter { tick: tick.clone() };
    }

    Signal::Hold
}
