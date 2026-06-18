import { TradeType, TradeStatus } from '../types/trading';

export function evaluateTrade(
  type: TradeType,
  entryPrice: number,
  exitPrice: number,
  amount: number
): { status: TradeStatus; pnl: number } {
  let status: TradeStatus = 'LOST';
  
  if (type === 'BUY') {
    status = exitPrice > entryPrice ? 'WON' : 'LOST';
  } else {
    status = exitPrice < entryPrice ? 'WON' : 'LOST';
  }

  const pnl = status === 'WON' ? amount : -amount;

  return { status, pnl };
}
