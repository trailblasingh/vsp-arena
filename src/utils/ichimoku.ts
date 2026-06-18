import { Candle } from '../types/trading';

export interface IchimokuPoint {
  time: number;
  value: number;
}

export interface IchimokuData {
  tenkan: IchimokuPoint[];
  kijun: IchimokuPoint[];
  senkouA: IchimokuPoint[];
  senkouB: IchimokuPoint[];
  chikou: IchimokuPoint[];
}

function getMinMax(candles: Candle[], start: number, end: number): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (let i = start; i <= end; i++) {
    if (candles[i].low < min) min = candles[i].low;
    if (candles[i].high > max) max = candles[i].high;
  }
  return { min, max };
}

export function calculateIchimoku(candles: Candle[]): IchimokuData {
  const tenkan: IchimokuPoint[] = [];
  const kijun: IchimokuPoint[] = [];
  const senkouA: IchimokuPoint[] = [];
  const senkouB: IchimokuPoint[] = [];
  const chikou: IchimokuPoint[] = [];

  const n = candles.length;
  if (n === 0) {
    return { tenkan, kijun, senkouA, senkouB, chikou };
  }

  // Determine time interval between candles (usually 1 second in our game)
  const interval = n > 1 ? candles[1].time - candles[0].time : 1;

  for (let i = 0; i < n; i++) {
    const time = candles[i].time;

    // 1. Tenkan-sen (9-period average)
    if (i >= 8) {
      const { min, max } = getMinMax(candles, i - 8, i);
      tenkan.push({ time, value: +( (min + max) / 2 ).toFixed(2) });
    }

    // 2. Kijun-sen (26-period average)
    if (i >= 25) {
      const { min, max } = getMinMax(candles, i - 25, i);
      const val = +( (min + max) / 2 ).toFixed(2);
      kijun.push({ time, value: val });

      // 3. Senkou Span A (Average of Tenkan and Kijun, plotted 26 periods ahead)
      // We look up the latest Tenkan-sen value we just calculated
      const latestTenkan = tenkan[tenkan.length - 1];
      if (latestTenkan && latestTenkan.time === time) {
        const spanAValue = +( (latestTenkan.value + val) / 2 ).toFixed(2);
        senkouA.push({
          time: time + 26 * interval,
          value: spanAValue,
        });
      }
    }

    // 4. Senkou Span B (52-period average, plotted 26 periods ahead)
    if (i >= 51) {
      const { min, max } = getMinMax(candles, i - 51, i);
      const spanBValue = +( (min + max) / 2 ).toFixed(2);
      senkouB.push({
        time: time + 26 * interval,
        value: spanBValue,
      });
    }

    // 5. Chikou Span (Current close plotted 26 periods behind)
    // For index i, the Chikou Span is candles[i].close plotted at candles[i - 26].time
    if (i >= 26) {
      chikou.push({
        time: candles[i - 26].time,
        value: candles[i].close,
      });
    }
  }

  return { tenkan, kijun, senkouA, senkouB, chikou };
}
