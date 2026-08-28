export type AssetCategory = 'Equities' | 'Crypto' | 'Commodities' | 'Indices' | 'Forex';

export interface Asset {
  symbol: string;
  name: string;
  category: AssetCategory;
  price: number;
  change24h: number;
  change24hPercent: number;
  volume24h: string;
  marketCap: string;
  high52w: number;
  low52w: number;
  volatilityAnnualized: number;
  sentimentScore: number; // -1.0 to 1.0
  sentimentLabel: 'Very Bearish' | 'Bearish' | 'Neutral' | 'Bullish' | 'Very Bullish';
  historicalData: CandlePoint[];
}

export interface CandlePoint {
  timestamp: string; // ISO or date string
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  // Indicators computed
  sma20?: number;
  ema50?: number;
  ema200?: number;
  bbUpper?: number;
  bbLower?: number;
  bbMiddle?: number;
  rsi?: number;
  macd?: number;
  macdSignal?: number;
  macdHist?: number;
}

export type MLModelType = 'ensemble' | 'lstm' | 'prophet' | 'xgboost' | 'arima';

export interface ModelMetadata {
  id: MLModelType;
  name: string;
  algorithm: string;
  description: string;
  mae: number;
  rmse: number;
  mape: number;
  directionalAccuracy: number; // e.g. 78.4%
  r2Score: number;
  latencyMs: number;
  confidenceScore: number; // 0 to 100
  weightInEnsemble: number; // 0.0 to 1.0
  featuresUsed: string[];
  parameters: Record<string, string | number>;
}

export interface ForecastPoint {
  timestamp: string;
  dateStr: string;
  predictedClose: number;
  upper95: number;
  lower95: number;
  upper80: number;
  lower80: number;
  driftPercent: number;
  modelPredictions: Record<MLModelType, number>;
}

export interface DecompositionData {
  dates: string[];
  observed: number[];
  trend: number[];
  seasonal: number[];
  residual: number[];
}

export interface MonteCarloPath {
  id: number;
  path: number[];
  finalPrice: number;
  percentReturn: number;
}

export interface MonteCarloSummary {
  simulationsCount: number;
  daysHorizon: number;
  medianFinalPrice: number;
  p5WorstPrice: number;
  p95BestPrice: number;
  probabilityOfProfit: number;
  expectedReturnPercent: number;
  paths: MonteCarloPath[];
}

export interface FeatureImportanceItem {
  feature: string;
  category: 'Technical' | 'Macro' | 'Sentiment' | 'OrderFlow';
  importance: number; // 0 to 100
  correlation: 'Positive' | 'Negative';
}

export interface NewsSentimentItem {
  id: string;
  source: string;
  headline: string;
  timestamp: string;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  score: number; // -1 to 1
  impact: 'High' | 'Medium' | 'Low';
  relevantSymbols: string[];
}

export interface BacktestSettings {
  initialCapital: number;
  modelThresholdBuy: number; // forecast % gain required to buy
  modelThresholdSell: number; // forecast % drop required to sell/short
  stopLossPercent: number;
  takeProfitPercent: number;
  selectedModel: MLModelType;
  allowShort: boolean;
  lookbackDays: number;
}

export interface TradeRecord {
  id: string;
  date: string;
  type: 'BUY' | 'SELL' | 'SHORT' | 'COVER';
  entryPrice: number;
  exitPrice: number;
  shares: number;
  pnl: number;
  pnlPercent: number;
  holdingDays: number;
  reason: string;
}

export interface BacktestResults {
  equityCurve: { date: string; portfolioValue: number; benchmarkValue: number }[];
  totalReturnPercent: number;
  benchmarkReturnPercent: number;
  annualizedAlpha: number;
  annualizedBeta: number;
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdownPercent: number;
  winRatePercent: number;
  profitFactor: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  trades: TradeRecord[];
}

export interface RiskMetrics {
  var95HistoricalPercent: number; // 1-day 95% Value-at-Risk
  var99HistoricalPercent: number;
  cvar95Percent: number; // Expected Shortfall
  annualizedVolPercent: number;
  betaToSPY: number;
  kellyRecommendedSizePercent: number;
  sharpeRatio: number;
  decisionRecommendation: 'STRONG BUY' | 'ACCUMULATE' | 'HOLD' | 'TRIM' | 'STRONG SELL';
  decisionConfidence: number;
  keyDrivers: string[];
}

export interface PriceAlert {
  id: string;
  symbol: string;
  targetPrice: number;
  condition: 'ABOVE' | 'BELOW' | 'FORECAST_DRIFT_ABOVE' | 'RSI_OVERBOUGHT' | 'RSI_OVERSOLD';
  currentValue: number;
  createdDate: string;
  triggered: boolean;
  notes: string;
}
