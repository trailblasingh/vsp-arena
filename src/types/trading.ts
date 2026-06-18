export interface Candle {
  time: number; // Unix timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
}

export type TradeType = 'BUY' | 'SELL';
export type TradeStatus = 'OPEN' | 'WON' | 'LOST';

export interface Trade {
  id: string;
  type: TradeType;
  amount: number;
  entryPrice: number;
  exitPrice?: number;
  entryTime: number; // Unix timestamp in seconds
  exitTime: number;  // Unix timestamp in seconds
  status: TradeStatus;
  pnl: number;
  priceHistory: number[]; // Record of prices during the 30-second trade duration for replay
}

export interface LeaderboardEntry {
  name: string;
  balance: number;
  winRate: number;
  winStreak: number;
  date: string;
}

export type BadgeType = 'None' | 'Bronze' | 'Silver' | 'Gold' | 'Diamond';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
  icon: string;
}

export interface DailyChallenge {
  goal: number;
  highestBalance: number;
  badge: BadgeType;
  completed: boolean;
}

export type MarketRegimeType =
  | 'BULL_MARKET'
  | 'BEAR_MARKET'
  | 'SMART_MONEY_ACCUMULATION'
  | 'SMART_MONEY_DISTRIBUTION'
  | 'SHORT_SQUEEZE'
  | 'LONG_LIQUIDATION'
  | 'NEWS_SPIKE'
  | 'RANGE_EXPANSION'
  | 'TREND_DAY'
  | 'CHOPPY_DAY'
  | 'FLASH_CRASH'
  | 'FOMO_BUYING'
  | 'PANIC_SELLING'
  | 'GAMMA_RAMP';

export interface MarketState {
  regime: MarketRegimeType;
  name: string;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral' | 'Extreme Bullish' | 'Extreme Bearish';
  volume: number; // in Millions, e.g. 12.4
  change24h: number; // percentage, e.g. 2.4
}
