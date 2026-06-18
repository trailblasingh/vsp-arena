import { Candle, MarketRegimeType, MarketState } from '../types/trading';

// Pre-configured market states for each regime
export const REGIMES_INFO: Record<MarketRegimeType, Omit<MarketState, 'change24h'>> = {
  BULL_MARKET: {
    regime: 'BULL_MARKET',
    name: 'Bull Market',
    sentiment: 'Bullish',
    volume: 18.5,
  },
  BEAR_MARKET: {
    regime: 'BEAR_MARKET',
    name: 'Bear Market',
    sentiment: 'Bearish',
    volume: 19.2,
  },
  SMART_MONEY_ACCUMULATION: {
    regime: 'SMART_MONEY_ACCUMULATION',
    name: 'Smart Money Accumulation',
    sentiment: 'Neutral',
    volume: 11.2,
  },
  SMART_MONEY_DISTRIBUTION: {
    regime: 'SMART_MONEY_DISTRIBUTION',
    name: 'Smart Money Distribution',
    sentiment: 'Neutral',
    volume: 12.8,
  },
  SHORT_SQUEEZE: {
    regime: 'SHORT_SQUEEZE',
    name: 'Short Squeeze! 🔥',
    sentiment: 'Extreme Bullish',
    volume: 24.5,
  },
  LONG_LIQUIDATION: {
    regime: 'LONG_LIQUIDATION',
    name: 'Long Liquidation! 💥',
    sentiment: 'Extreme Bearish',
    volume: 26.1,
  },
  NEWS_SPIKE: {
    regime: 'NEWS_SPIKE',
    name: 'Breaking News Spike ⚡',
    sentiment: 'Extreme Bullish',
    volume: 29.8,
  },
  RANGE_EXPANSION: {
    regime: 'RANGE_EXPANSION',
    name: 'Range Expansion',
    sentiment: 'Neutral',
    volume: 15.4,
  },
  TREND_DAY: {
    regime: 'TREND_DAY',
    name: 'Persistent Trend Day',
    sentiment: 'Bullish',
    volume: 14.1,
  },
  CHOPPY_DAY: {
    regime: 'CHOPPY_DAY',
    name: 'Choppy Consolidation',
    sentiment: 'Neutral',
    volume: 8.9,
  },
  FLASH_CRASH: {
    regime: 'FLASH_CRASH',
    name: 'FLASH CRASH! 📉',
    sentiment: 'Extreme Bearish',
    volume: 34.5,
  },
  FOMO_BUYING: {
    regime: 'FOMO_BUYING',
    name: 'FOMO Buying Surge 🚀',
    sentiment: 'Extreme Bullish',
    volume: 23.4,
  },
  PANIC_SELLING: {
    regime: 'PANIC_SELLING',
    name: 'Panic Liquidations 💥',
    sentiment: 'Extreme Bearish',
    volume: 28.1,
  },
  GAMMA_RAMP: {
    regime: 'GAMMA_RAMP',
    name: 'Parabolic Gamma Ramp ⚡',
    sentiment: 'Extreme Bullish',
    volume: 25.2,
  },
};

const REGIMES: MarketRegimeType[] = [
  'BULL_MARKET',
  'BEAR_MARKET',
  'SMART_MONEY_ACCUMULATION',
  'SMART_MONEY_DISTRIBUTION',
  'SHORT_SQUEEZE',
  'LONG_LIQUIDATION',
  'NEWS_SPIKE',
  'RANGE_EXPANSION',
  'TREND_DAY',
  'CHOPPY_DAY',
  'FLASH_CRASH',
  'FOMO_BUYING',
  'PANIC_SELLING',
  'GAMMA_RAMP',
];

interface EngineInternalState {
  currentPrice: number;
  regime: MarketRegimeType;
  regimeDuration: number; // in seconds
  regimeTimeLeft: number; // in seconds
  newsSpikeStep: number;  // 0: none, >0: steps remaining
  newsSpikeDirection: number; // 1 or -1
  accumulationBase: number;
}

const engineState: EngineInternalState = {
  currentPrice: 100.0,
  regime: 'BULL_MARKET',
  regimeDuration: 45,
  regimeTimeLeft: 45,
  newsSpikeStep: 0,
  newsSpikeDirection: 1,
  accumulationBase: 100.0,
};

// Rotates to a random new regime, avoiding the current one
export function selectNewRegime(currentRegime: MarketRegimeType): MarketRegimeType {
  const filtered = REGIMES.filter((r) => r !== currentRegime);
  const randomIndex = Math.floor(Math.random() * filtered.length);
  return filtered[randomIndex];
}

// Generate the next 1-second candle based on the previous close and the current engine state
export function generateNextCandle(prevClose: number, timestamp: number): { candle: Candle; newState: MarketState } {
  // Update regime timer
  engineState.regimeTimeLeft -= 1;
  
  if (engineState.regimeTimeLeft <= 0) {
    const nextReg = selectNewRegime(engineState.regime);
    engineState.regime = nextReg;
    // Randomize duration between 35 and 60 seconds
    const duration = Math.floor(Math.random() * 26) + 35;
    engineState.regimeDuration = duration;
    engineState.regimeTimeLeft = duration;
    
    // Set up regime-specific internal anchors
    if (nextReg === 'SMART_MONEY_ACCUMULATION' || nextReg === 'SMART_MONEY_DISTRIBUTION') {
      engineState.accumulationBase = prevClose;
    }
    
    // Trigger news spike setups
    if (nextReg === 'NEWS_SPIKE') {
      engineState.newsSpikeStep = 5; // 5 seconds of spike + pullback activity
      engineState.newsSpikeDirection = Math.random() > 0.4 ? 1 : -1;
    }
  }

  const regime = engineState.regime;
  const elapsed = engineState.regimeDuration - engineState.regimeTimeLeft;
  let drift = 0;
  let volatility = 0.003; // Base volatility multiplier (0.3%)

  switch (regime) {
    case 'BULL_MARKET':
      drift = 0.0006; // Upward drift
      volatility = 0.0025;
      break;
    case 'BEAR_MARKET':
      drift = -0.0007; // Downward drift
      volatility = 0.0028;
      break;
    case 'SMART_MONEY_ACCUMULATION':
      // Consolidates in a narrow range (-1% to +1% of base), then breaks out in the last 10 seconds
      if (engineState.regimeTimeLeft < 12) {
        drift = 0.0025; // Sharp breakout
        volatility = 0.004;
      } else {
        const offsetPercent = (prevClose - engineState.accumulationBase) / engineState.accumulationBase;
        drift = -offsetPercent * 0.015; // Stable mean reversion
        volatility = 0.0015;
      }
      break;
    case 'SMART_MONEY_DISTRIBUTION':
      if (engineState.regimeTimeLeft < 12) {
        drift = -0.0028; // Bearish breakdown
        volatility = 0.0045;
      } else {
        const offsetPercent = (prevClose - engineState.accumulationBase) / engineState.accumulationBase;
        drift = -offsetPercent * 0.015;
        volatility = 0.0018;
      }
      break;
    case 'SHORT_SQUEEZE':
      drift = 0.0038;
      volatility = 0.0055;
      break;
    case 'LONG_LIQUIDATION':
      drift = -0.0045;
      volatility = 0.0065;
      break;
    case 'NEWS_SPIKE':
      if (engineState.newsSpikeStep === 5) {
        drift = 0.018 * engineState.newsSpikeDirection; // 1.8% spike in 1 second
        volatility = 0.008;
      } else if (engineState.newsSpikeStep > 0) {
        drift = -0.003 * engineState.newsSpikeDirection; // Retrace
        volatility = 0.003;
      } else {
        drift = (Math.random() - 0.5) * 0.001;
        volatility = 0.0025;
      }
      if (engineState.newsSpikeStep > 0) {
        engineState.newsSpikeStep -= 1;
      }
      break;
    case 'RANGE_EXPANSION':
      const wave = Math.sin(elapsed * 0.25);
      drift = wave * 0.0022;
      volatility = 0.0035;
      break;
    case 'TREND_DAY':
      drift = 0.0005;
      volatility = 0.0012;
      break;
    case 'CHOPPY_DAY':
      drift = (Math.random() - 0.5) * 0.0005;
      volatility = 0.0022;
      break;
    case 'FLASH_CRASH':
      // Massive V-shaped dump and pump
      if (elapsed <= 3) {
        drift = -0.022; // Extreme dump (-2.2% per second)
        volatility = 0.005;
      } else if (elapsed <= 8) {
        drift = 0.015; // Quick recovery bounce
        volatility = 0.004;
      } else {
        drift = 0.0005;
        volatility = 0.002;
      }
      break;
    case 'FOMO_BUYING':
      // Steady vertical climb with very small red candles
      drift = 0.0028;
      volatility = 0.0012;
      break;
    case 'PANIC_SELLING':
      // Steady cascading drops
      drift = -0.0032;
      volatility = 0.0035;
      break;
    case 'GAMMA_RAMP':
      // Parabolically accelerating up-move
      drift = 0.0015 + (elapsed * 0.0001); // Speeds up over time
      volatility = 0.0025;
      break;
  }

  // Calculate high, low, open, close
  const open = Math.max(10.0, prevClose); // Prevent starting value from dropping below $10
  
  // Random noise component
  const randNoise = (Math.random() - 0.5) * 2; // -1 to +1
  let changePercent = drift + randNoise * volatility;
  
  // Clamp the change percentage to prevent extreme swings (max 3% per second)
  changePercent = Math.max(-0.035, Math.min(0.035, changePercent));
  
  let close = open * (1 + changePercent);
  if (close < 10.0) {
    close = 10.0; // Floor price at $10 to protect chart maths
  }
  
  // High and low must wrap open and close
  const maxOC = Math.max(open, close);
  const minOC = Math.min(open, close);
  const high = maxOC * (1 + Math.random() * 0.0015);
  const low = minOC * (1 - Math.random() * 0.0015);

  engineState.currentPrice = close;

  // Derive change24h dynamically for realism (relative to starting reference price of 100)
  const initialBase = 100.0;
  const change24h = ((close - initialBase) / initialBase) * 100;

  // Build the regime info response
  const regimeInfo = REGIMES_INFO[regime];
  const newState: MarketState = {
    ...regimeInfo,
    volume: +(regimeInfo.volume + (Math.random() - 0.5) * 2).toFixed(1), // Slight volume fluctuation
    change24h: +change24h.toFixed(2),
  };

  return {
    candle: {
      time: timestamp,
      open: +open.toFixed(2),
      high: +high.toFixed(2),
      low: +low.toFixed(2),
      close: +close.toFixed(2),
    },
    newState,
  };
}

// Generate historical candles to prepulate the chart (e.g. 150 candles)
export function generateHistory(count: number): { candles: Candle[]; finalPrice: number } {
  const candles: Candle[] = [];
  let currentPrice = 100.0;
  const now = Math.floor(Date.now() / 1000);
  
  // Generate back in time
  const startTime = now - count;
  
  // Temporarily set engineState price to 100 for generation
  engineState.currentPrice = 100.0;
  engineState.regime = 'CHOPPY_DAY';
  engineState.regimeTimeLeft = 30;

  for (let i = 0; i < count; i++) {
    const timestamp = startTime + i;
    const { candle } = generateNextCandle(currentPrice, timestamp);
    candles.push(candle);
    currentPrice = candle.close;
  }

  // Shift prices so the final price is EXACTLY 100.00 on load
  const offset = 100.0 - currentPrice;
  for (const c of candles) {
    c.open = +(c.open + offset).toFixed(2);
    c.high = +(c.high + offset).toFixed(2);
    c.low = +(c.low + offset).toFixed(2);
    c.close = +(c.close + offset).toFixed(2);
  }

  // Clean up initial state
  engineState.currentPrice = 100.0;
  engineState.regimeTimeLeft = 45;
  engineState.regime = 'BULL_MARKET';

  return {
    candles,
    finalPrice: 100.0,
  };
}
