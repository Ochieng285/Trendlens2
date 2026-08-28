import { Asset, CandlePoint, NewsSentimentItem } from '../types/market';
import { enrichCandlesWithIndicators } from '../utils/technicalIndicators';

// Helper to generate realistic historical price series
function generateHistoricalCandles(
  basePrice: number,
  days: number,
  drift: number,
  volatility: number,
  volumeBase: number,
  trendPattern: 'bullish' | 'volatile_bull' | 'cyclical' | 'breakout' | 'steady_growth'
): CandlePoint[] {
  const candles: CandlePoint[] = [];
  const now = new Date();
  
  let currentClose = basePrice;

  // Generate data from 'days' ago up to today
  for (let i = days; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateStr = d.toISOString().split('T')[0];

    // Day of week cycle
    const dayOfWeek = d.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    if (isWeekend && trendPattern !== 'volatile_bull') {
      // Skip weekends for equities/commodities
      continue;
    }

    // Pattern influence
    let patternDrift = drift;
    const progress = (days - i) / days;
    if (trendPattern === 'breakout' && progress > 0.7) {
      patternDrift += 0.003;
    } else if (trendPattern === 'cyclical') {
      patternDrift += Math.sin(progress * Math.PI * 4) * 0.004;
    }

    // Random walk with drift and volatility
    const randShock = (Math.random() - 0.485) * 2;
    const dailyReturn = patternDrift + randShock * volatility;
    
    const open = currentClose;
    const close = Math.max(1, Number((open * (1 + dailyReturn)).toFixed(2)));
    const spread = Math.abs(close - open);
    const high = Number((Math.max(open, close) + Math.random() * spread * 0.8 + close * 0.004).toFixed(2));
    const low = Number((Math.min(open, close) - Math.random() * spread * 0.8 - close * 0.004).toFixed(2));
    
    const volMultiplier = 0.7 + Math.random() * 0.6 + (Math.abs(dailyReturn) / volatility) * 0.5;
    const volume = Math.floor(volumeBase * volMultiplier);

    currentClose = close;

    candles.push({
      timestamp: dateStr,
      open,
      high,
      low,
      close,
      volume,
    });
  }

  return enrichCandlesWithIndicators(candles);
}

// Generate base historical assets
const nvdaCandles = generateHistoricalCandles(112.5, 240, 0.0022, 0.024, 48500000, 'breakout');
const btcCandles = generateHistoricalCandles(58200, 240, 0.0018, 0.031, 28400000000, 'volatile_bull');
const spyCandles = generateHistoricalCandles(520.0, 240, 0.0008, 0.009, 65000000, 'steady_growth');
const aaplCandles = generateHistoricalCandles(210.0, 240, 0.0009, 0.013, 52000000, 'cyclical');
const tslaCandles = generateHistoricalCandles(185.0, 240, 0.0012, 0.035, 78000000, 'volatile_bull');
const ethCandles = generateHistoricalCandles(2950, 240, 0.0014, 0.034, 14200000000, 'volatile_bull');
const goldCandles = generateHistoricalCandles(2340, 240, 0.0009, 0.008, 120000000, 'steady_growth');
const msftCandles = generateHistoricalCandles(410, 240, 0.0008, 0.012, 22000000, 'steady_growth');

export const INITIAL_ASSETS: Asset[] = [
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    category: 'Equities',
    price: nvdaCandles[nvdaCandles.length - 1].close,
    change24h: Number((nvdaCandles[nvdaCandles.length - 1].close - nvdaCandles[nvdaCandles.length - 2].close).toFixed(2)),
    change24hPercent: Number(
      (
        ((nvdaCandles[nvdaCandles.length - 1].close - nvdaCandles[nvdaCandles.length - 2].close) /
          nvdaCandles[nvdaCandles.length - 2].close) *
        100
      ).toFixed(2)
    ),
    volume24h: '54.2M',
    marketCap: '$3.18T',
    high52w: 140.76,
    low52w: 86.42,
    volatilityAnnualized: 38.2,
    sentimentScore: 0.74,
    sentimentLabel: 'Bullish',
    historicalData: nvdaCandles,
  },
  {
    symbol: 'BTC/USD',
    name: 'Bitcoin',
    category: 'Crypto',
    price: btcCandles[btcCandles.length - 1].close,
    change24h: Number((btcCandles[btcCandles.length - 1].close - btcCandles[btcCandles.length - 2].close).toFixed(2)),
    change24hPercent: Number(
      (
        ((btcCandles[btcCandles.length - 1].close - btcCandles[btcCandles.length - 2].close) /
          btcCandles[btcCandles.length - 2].close) *
        100
      ).toFixed(2)
    ),
    volume24h: '$31.4B',
    marketCap: '$1.34T',
    high52w: 73750,
    low52w: 49100,
    volatilityAnnualized: 49.5,
    sentimentScore: 0.62,
    sentimentLabel: 'Bullish',
    historicalData: btcCandles,
  },
  {
    symbol: 'SPY',
    name: 'SPDR S&P 500 ETF Trust',
    category: 'Indices',
    price: spyCandles[spyCandles.length - 1].close,
    change24h: Number((spyCandles[spyCandles.length - 1].close - spyCandles[spyCandles.length - 2].close).toFixed(2)),
    change24hPercent: Number(
      (
        ((spyCandles[spyCandles.length - 1].close - spyCandles[spyCandles.length - 2].close) /
          spyCandles[spyCandles.length - 2].close) *
        100
      ).toFixed(2)
    ),
    volume24h: '68.9M',
    marketCap: '$580B',
    high52w: 585.1,
    low52w: 492.3,
    volatilityAnnualized: 14.8,
    sentimentScore: 0.45,
    sentimentLabel: 'Bullish',
    historicalData: spyCandles,
  },
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    category: 'Equities',
    price: aaplCandles[aaplCandles.length - 1].close,
    change24h: Number((aaplCandles[aaplCandles.length - 1].close - aaplCandles[aaplCandles.length - 2].close).toFixed(2)),
    change24hPercent: Number(
      (
        ((aaplCandles[aaplCandles.length - 1].close - aaplCandles[aaplCandles.length - 2].close) /
          aaplCandles[aaplCandles.length - 2].close) *
        100
      ).toFixed(2)
    ),
    volume24h: '48.1M',
    marketCap: '$3.42T',
    high52w: 237.23,
    low52w: 164.08,
    volatilityAnnualized: 21.4,
    sentimentScore: 0.38,
    sentimentLabel: 'Neutral',
    historicalData: aaplCandles,
  },
  {
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    category: 'Equities',
    price: tslaCandles[tslaCandles.length - 1].close,
    change24h: Number((tslaCandles[tslaCandles.length - 1].close - tslaCandles[tslaCandles.length - 2].close).toFixed(2)),
    change24hPercent: Number(
      (
        ((tslaCandles[tslaCandles.length - 1].close - tslaCandles[tslaCandles.length - 2].close) /
          tslaCandles[tslaCandles.length - 2].close) *
        100
      ).toFixed(2)
    ),
    volume24h: '82.7M',
    marketCap: '$745B',
    high52w: 271.0,
    low52w: 138.8,
    volatilityAnnualized: 56.1,
    sentimentScore: 0.22,
    sentimentLabel: 'Neutral',
    historicalData: tslaCandles,
  },
  {
    symbol: 'ETH/USD',
    name: 'Ethereum',
    category: 'Crypto',
    price: ethCandles[ethCandles.length - 1].close,
    change24h: Number((ethCandles[ethCandles.length - 1].close - ethCandles[ethCandles.length - 2].close).toFixed(2)),
    change24hPercent: Number(
      (
        ((ethCandles[ethCandles.length - 1].close - ethCandles[ethCandles.length - 2].close) /
          ethCandles[ethCandles.length - 2].close) *
        100
      ).toFixed(2)
    ),
    volume24h: '$15.8B',
    marketCap: '$382B',
    high52w: 4092,
    low52w: 2140,
    volatilityAnnualized: 52.8,
    sentimentScore: 0.51,
    sentimentLabel: 'Bullish',
    historicalData: ethCandles,
  },
  {
    symbol: 'XAU/USD',
    name: 'Gold Spot',
    category: 'Commodities',
    price: goldCandles[goldCandles.length - 1].close,
    change24h: Number((goldCandles[goldCandles.length - 1].close - goldCandles[goldCandles.length - 2].close).toFixed(2)),
    change24hPercent: Number(
      (
        ((goldCandles[goldCandles.length - 1].close - goldCandles[goldCandles.length - 2].close) /
          goldCandles[goldCandles.length - 2].close) *
        100
      ).toFixed(2)
    ),
    volume24h: '$180M',
    marketCap: '$16.2T',
    high52w: 2530,
    low52w: 1980,
    volatilityAnnualized: 12.9,
    sentimentScore: 0.68,
    sentimentLabel: 'Bullish',
    historicalData: goldCandles,
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    category: 'Equities',
    price: msftCandles[msftCandles.length - 1].close,
    change24h: Number((msftCandles[msftCandles.length - 1].close - msftCandles[msftCandles.length - 2].close).toFixed(2)),
    change24hPercent: Number(
      (
        ((msftCandles[msftCandles.length - 1].close - msftCandles[msftCandles.length - 2].close) /
          msftCandles[msftCandles.length - 2].close) *
        100
      ).toFixed(2)
    ),
    volume24h: '24.9M',
    marketCap: '$3.22T',
    high52w: 468.35,
    low52w: 388.0,
    volatilityAnnualized: 19.8,
    sentimentScore: 0.65,
    sentimentLabel: 'Bullish',
    historicalData: msftCandles,
  },
];

export const SAMPLE_NEWS: NewsSentimentItem[] = [
  {
    id: 'news-1',
    source: 'Bloomberg Terminal ML Stream',
    headline: 'Data center GPU demand surges as hyperscalers increase CapEx forecasts by 28%',
    timestamp: '12m ago',
    sentiment: 'Bullish',
    score: 0.88,
    impact: 'High',
    relevantSymbols: ['NVDA', 'MSFT'],
  },
  {
    id: 'news-2',
    source: 'Federal Reserve Policy Monitor',
    headline: 'Core PCE inflation print decelerates to 2.6% YoY, increasing probability of rate cut path',
    timestamp: '48m ago',
    sentiment: 'Bullish',
    score: 0.72,
    impact: 'High',
    relevantSymbols: ['SPY', 'BTC/USD', 'XAU/USD'],
  },
  {
    id: 'news-3',
    source: 'On-Chain Quant Signals',
    headline: 'Long-term holder BTC net accumulation hits 3-month peak amidst exchange reserves drawdown',
    timestamp: '1h ago',
    sentiment: 'Bullish',
    score: 0.67,
    impact: 'Medium',
    relevantSymbols: ['BTC/USD', 'ETH/USD'],
  },
  {
    id: 'news-4',
    source: 'Tech Insights Daily',
    headline: 'Next-gen enterprise software renewal rates show resilient gross retention in AI cloud suites',
    timestamp: '2h ago',
    sentiment: 'Bullish',
    score: 0.54,
    impact: 'Medium',
    relevantSymbols: ['MSFT', 'AAPL'],
  },
  {
    id: 'news-5',
    source: 'Options Order Flow Desk',
    headline: 'Unusual institutional call volume observed on semiconductor ETF strikes 15% out-of-the-money',
    timestamp: '3h ago',
    sentiment: 'Bullish',
    score: 0.61,
    impact: 'Medium',
    relevantSymbols: ['NVDA'],
  },
  {
    id: 'news-6',
    source: 'Macro Commodities Review',
    headline: 'Central banks expand bullion reserves for 11th consecutive quarter as hedge diversification',
    timestamp: '4h ago',
    sentiment: 'Bullish',
    score: 0.79,
    impact: 'Medium',
    relevantSymbols: ['XAU/USD'],
  },
];
