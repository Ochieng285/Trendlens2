import { CandlePoint } from '../types/market';

/**
 * Calculates Simple Moving Average (SMA)
 */
export function calculateSMA(data: number[], period: number): (number | undefined)[] {
  const result: (number | undefined)[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(undefined);
    } else {
      let sum = 0;
      for (let j = i - period + 1; j <= i; j++) {
        sum += data[j];
      }
      result.push(Number((sum / period).toFixed(2)));
    }
  }
  return result;
}

/**
 * Calculates Exponential Moving Average (EMA)
 */
export function calculateEMA(data: number[], period: number): (number | undefined)[] {
  const result: (number | undefined)[] = [];
  const multiplier = 2 / (period + 1);

  let initialSMA = 0;
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(undefined);
    } else if (i === period - 1) {
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += data[j];
      }
      initialSMA = sum / period;
      result.push(Number(initialSMA.toFixed(2)));
    } else {
      const prevEMA = result[i - 1]!;
      const currentEMA = (data[i] - prevEMA) * multiplier + prevEMA;
      result.push(Number(currentEMA.toFixed(2)));
    }
  }
  return result;
}

/**
 * Calculates Bollinger Bands (period=20, stdDev=2)
 */
export function calculateBollingerBands(
  closes: number[],
  period: number = 20,
  stdDevMultiplier: number = 2
): { upper: (number | undefined)[]; middle: (number | undefined)[]; lower: (number | undefined)[] } {
  const middle = calculateSMA(closes, period);
  const upper: (number | undefined)[] = [];
  const lower: (number | undefined)[] = [];

  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1 || middle[i] === undefined) {
      upper.push(undefined);
      lower.push(undefined);
    } else {
      const mid = middle[i]!;
      let varianceSum = 0;
      for (let j = i - period + 1; j <= i; j++) {
        varianceSum += Math.pow(closes[j] - mid, 2);
      }
      const stdDev = Math.sqrt(varianceSum / period);
      upper.push(Number((mid + stdDevMultiplier * stdDev).toFixed(2)));
      lower.push(Number((mid - stdDevMultiplier * stdDev).toFixed(2)));
    }
  }

  return { upper, middle, lower };
}

/**
 * Calculates Relative Strength Index (RSI) - 14 period default
 */
export function calculateRSI(closes: number[], period: number = 14): (number | undefined)[] {
  const result: (number | undefined)[] = [];
  if (closes.length <= period) {
    return closes.map(() => undefined);
  }

  let gains = 0;
  let losses = 0;

  // First period
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = 0; i < period; i++) {
    result.push(undefined);
  }

  let rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  let rsi = 100 - 100 / (1 + rs);
  result.push(Number(rsi.toFixed(1)));

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const currentGain = diff > 0 ? diff : 0;
    const currentLoss = diff < 0 ? Math.abs(diff) : 0;

    avgGain = (avgGain * (period - 1) + currentGain) / period;
    avgLoss = (avgLoss * (period - 1) + currentLoss) / period;

    rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    rsi = 100 - 100 / (1 + rs);
    result.push(Number(rsi.toFixed(1)));
  }

  return result;
}

/**
 * Calculates MACD (12, 26, 9)
 */
export function calculateMACD(
  closes: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): {
  macdLine: (number | undefined)[];
  signalLine: (number | undefined)[];
  histogram: (number | undefined)[];
} {
  const fastEMA = calculateEMA(closes, fastPeriod);
  const slowEMA = calculateEMA(closes, slowPeriod);
  const macdLine: (number | undefined)[] = [];

  for (let i = 0; i < closes.length; i++) {
    if (fastEMA[i] === undefined || slowEMA[i] === undefined) {
      macdLine.push(undefined);
    } else {
      macdLine.push(Number((fastEMA[i]! - slowEMA[i]!).toFixed(2)));
    }
  }

  // Filter defined values for signal line EMA calculation
  const validMacdIndices = macdLine.map((val, idx) => (val !== undefined ? idx : -1)).filter(idx => idx !== -1);
  const validMacdValues = validMacdIndices.map(idx => macdLine[idx]!);
  const validSignal = calculateEMA(validMacdValues, signalPeriod);

  const signalLine: (number | undefined)[] = closes.map(() => undefined);
  validMacdIndices.forEach((origIdx, i) => {
    signalLine[origIdx] = validSignal[i];
  });

  const histogram: (number | undefined)[] = [];
  for (let i = 0; i < closes.length; i++) {
    if (macdLine[i] !== undefined && signalLine[i] !== undefined) {
      histogram.push(Number((macdLine[i]! - signalLine[i]!).toFixed(2)));
    } else {
      histogram.push(undefined);
    }
  }

  return { macdLine, signalLine, histogram };
}

/**
 * Enriches raw candle array with calculated indicators
 */
export function enrichCandlesWithIndicators(candles: CandlePoint[]): CandlePoint[] {
  const closes = candles.map(c => c.close);
  const sma20 = calculateSMA(closes, 20);
  const ema50 = calculateEMA(closes, 50);
  const ema200 = calculateEMA(closes, 200);
  const bb = calculateBollingerBands(closes, 20, 2);
  const rsi = calculateRSI(closes, 14);
  const macd = calculateMACD(closes, 12, 26, 9);

  return candles.map((candle, idx) => ({
    ...candle,
    sma20: sma20[idx],
    ema50: ema50[idx],
    ema200: ema200[idx],
    bbUpper: bb.upper[idx],
    bbMiddle: bb.middle[idx],
    bbLower: bb.lower[idx],
    rsi: rsi[idx],
    macd: macd.macdLine[idx],
    macdSignal: macd.signalLine[idx],
    macdHist: macd.histogram[idx],
  }));
}
