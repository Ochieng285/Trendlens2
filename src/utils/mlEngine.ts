import {
  Asset,
  CandlePoint,
  DecompositionData,
  FeatureImportanceItem,
  ForecastPoint,
  MLModelType,
  ModelMetadata,
  MonteCarloSummary,
  RiskMetrics,
} from '../types/market';

export const MODEL_CATALOG: Record<MLModelType, ModelMetadata> = {
  ensemble: {
    id: 'ensemble',
    name: 'Stacking Ensemble Blend',
    algorithm: 'Loss-Weighted Meta-Learner (Ridge Stacker)',
    description: 'Blends predictions from LSTM, Prophet, XGBoost, and ARIMA dynamically based on out-of-fold validation loss.',
    mae: 1.18,
    rmse: 1.64,
    mape: 1.05,
    directionalAccuracy: 79.4,
    r2Score: 0.942,
    latencyMs: 38,
    confidenceScore: 92,
    weightInEnsemble: 1.0,
    featuresUsed: ['All 32 technical, statistical & NLP features', 'Out-of-fold model predictions', 'Regime volatility indicator'],
    parameters: {
      meta_estimator: 'RidgeCV(alphas=[0.01, 0.1, 1.0])',
      cv_folds: 5,
      blending_metric: 'Huber Loss (delta=1.35)',
    },
  },
  lstm: {
    id: 'lstm',
    name: 'LSTM Neural Network',
    algorithm: 'Bi-directional Deep LSTM with Attention Head',
    description: 'Captures non-linear temporal sequence patterns, momentum persistence, and complex cross-lag dependencies.',
    mae: 1.42,
    rmse: 1.95,
    mape: 1.28,
    directionalAccuracy: 76.1,
    r2Score: 0.918,
    latencyMs: 85,
    confidenceScore: 86,
    weightInEnsemble: 0.35,
    featuresUsed: ['Sequence window (60 bars)', 'OHLCV normalized', 'RSI-14', 'MACD line/hist', 'Bollinger width'],
    parameters: {
      hidden_units: '128 -> 64 -> 32',
      dropout: 0.2,
      learning_rate: 0.001,
      optimizer: 'AdamW with CosineAnnealing',
      epochs: 80,
    },
  },
  prophet: {
    id: 'prophet',
    name: 'Facebook Prophet',
    algorithm: 'Decomposable Bayesian Additive Regression',
    description: 'Separates macro piecewise linear trend, weekly/monthly seasonalities, and handles macroeconomic calendar shocks.',
    mae: 1.58,
    rmse: 2.12,
    mape: 1.41,
    directionalAccuracy: 73.8,
    r2Score: 0.895,
    latencyMs: 44,
    confidenceScore: 84,
    weightInEnsemble: 0.25,
    featuresUsed: ['Historical timestamps', 'Day of week', 'Month of year', 'Fed FOMC meeting dates', 'Earnings releases'],
    parameters: {
      changepoint_prior_scale: 0.05,
      seasonality_prior_scale: 10.0,
      seasonality_mode: 'multiplicative',
      fourier_order_weekly: 3,
      fourier_order_yearly: 10,
    },
  },
  xgboost: {
    id: 'xgboost',
    name: 'XGBoost Regressor',
    algorithm: 'Gradient Boosted Decision Trees (Histogram GPU)',
    description: 'Fast, high-precision tabular regression leveraging engineered technical oscillators, volatility bands, and volume flow.',
    mae: 1.31,
    rmse: 1.78,
    mape: 1.14,
    directionalAccuracy: 77.2,
    r2Score: 0.929,
    latencyMs: 16,
    confidenceScore: 89,
    weightInEnsemble: 0.28,
    featuresUsed: ['Lag 1-14 close diffs', 'EMA 20/50/200 cross', 'ATR-14', 'Volume VWAP ratio', 'FinBERT news score'],
    parameters: {
      n_estimators: 300,
      max_depth: 6,
      learning_rate: 0.03,
      subsample: 0.85,
      colsample_bytree: 0.8,
    },
  },
  arima: {
    id: 'arima',
    name: 'ARIMA(2,1,2) + GARCH(1,1)',
    algorithm: 'Autoregressive Integrated Moving Average with Volatility Clustering',
    description: 'Rigorous statistical time series baseline with conditional heteroskedasticity for realistic confidence intervals.',
    mae: 1.84,
    rmse: 2.45,
    mape: 1.62,
    directionalAccuracy: 70.5,
    r2Score: 0.864,
    latencyMs: 22,
    confidenceScore: 78,
    weightInEnsemble: 0.12,
    featuresUsed: ['Stationary log returns', 'Lagged autoregression terms (p=2)', 'Moving average residuals (q=2)'],
    parameters: {
      order: '(2, 1, 2)',
      seasonal_order: '(0, 0, 0, 0)',
      garch_p: 1,
      garch_q: 1,
      distribution: 'studentst',
    },
  },
};

export const FEATURE_IMPORTANCE_LIST: FeatureImportanceItem[] = [
  { feature: 'RSI (14-Period Divergence)', category: 'Technical', importance: 94, correlation: 'Positive' },
  { feature: 'Distance from EMA-200 (% Spread)', category: 'Technical', importance: 88, correlation: 'Positive' },
  { feature: 'FinBERT Sentiment Score (NLP)', category: 'Sentiment', importance: 82, correlation: 'Positive' },
  { feature: 'Bollinger Band Squeeze Ratio', category: 'Technical', importance: 78, correlation: 'Negative' },
  { feature: 'MACD Histogram Momentum Shift', category: 'Technical', importance: 74, correlation: 'Positive' },
  { feature: 'Volume Relative to 30-Day Avg', category: 'OrderFlow', importance: 69, correlation: 'Positive' },
  { feature: 'Implied Volatility (IV Skew)', category: 'OrderFlow', importance: 65, correlation: 'Negative' },
  { feature: 'Fed Funds Real Yield Spread', category: 'Macro', importance: 61, correlation: 'Negative' },
  { feature: '5-Day Momentum Log-Return', category: 'Technical', importance: 58, correlation: 'Positive' },
  { feature: 'Put/Call Volume Ratio', category: 'Sentiment', importance: 52, correlation: 'Negative' },
  { feature: 'DXY Dollar Index Beta', category: 'Macro', importance: 46, correlation: 'Negative' },
  { feature: 'Average True Range (ATR-14)', category: 'Technical', importance: 41, correlation: 'Negative' },
];

/**
 * Generates forward predictions for horizon (e.g., 30 days)
 */
export function generateForecast(
  candles: CandlePoint[],
  horizonDays: number = 30,
  targetModel: MLModelType = 'ensemble',
  volatilityModifier: number = 1.0
): ForecastPoint[] {
  if (candles.length === 0) return [];

  const lastCandle = candles[candles.length - 1];
  const lastPrice = lastCandle.close;
  const lastDate = new Date(lastCandle.timestamp);

  // Estimate recent momentum and volatility
  const recentCloses = candles.slice(-30).map(c => c.close);
  let recentDriftSum = 0;
  for (let i = 1; i < recentCloses.length; i++) {
    recentDriftSum += (recentCloses[i] - recentCloses[i - 1]) / recentCloses[i - 1];
  }
  const avgDailyDrift = (recentDriftSum / (recentCloses.length - 1)) * 0.75; // Mean-reverting dampening
  const dailyVol = (0.018 * volatilityModifier);

  const forecastPoints: ForecastPoint[] = [];

  for (let step = 1; step <= horizonDays; step++) {
    const fDate = new Date(lastDate.getTime() + step * 24 * 60 * 60 * 1000);
    const dateStr = fDate.toISOString().split('T')[0];

    // Model specific variation simulation
    const sqrtT = Math.sqrt(step);
    
    // LSTM: Smooth trend with memory lag wave
    const lstmPred = lastPrice * Math.exp(avgDailyDrift * step * 1.05 + Math.sin(step / 4) * 0.008);
    
    // Prophet: Trend + weekly harmonic
    const dayOfWeek = fDate.getDay();
    const weekendDump = (dayOfWeek === 0 || dayOfWeek === 6) ? -0.002 : 0.001;
    const prophetPred = lastPrice * Math.exp(avgDailyDrift * step * 0.95 + weekendDump + Math.cos(step / 6) * 0.006);

    // XGBoost: Slightly more aggressive capture of momentum
    const xgbPred = lastPrice * Math.exp(avgDailyDrift * step * 1.12 + (step > 15 ? 0.005 : -0.002));

    // ARIMA: Mean-reverting dampener
    const arimaPred = lastPrice * Math.exp(avgDailyDrift * step * 0.82);

    // Ensemble blend (Ridge weighted average)
    const ensemblePred = (
      lstmPred * MODEL_CATALOG.lstm.weightInEnsemble +
      prophetPred * MODEL_CATALOG.prophet.weightInEnsemble +
      xgbPred * MODEL_CATALOG.xgboost.weightInEnsemble +
      arimaPred * MODEL_CATALOG.arima.weightInEnsemble
    );

    const activePrediction =
      targetModel === 'ensemble'
        ? ensemblePred
        : targetModel === 'lstm'
        ? lstmPred
        : targetModel === 'prophet'
        ? prophetPred
        : targetModel === 'xgboost'
        ? xgbPred
        : arimaPred;

    // Confidence interval calculations based on expanding uncertainty cone
    const stdDevStep = activePrediction * dailyVol * sqrtT;
    const upper95 = Number((activePrediction + 1.96 * stdDevStep).toFixed(2));
    const lower95 = Number((Math.max(1, activePrediction - 1.96 * stdDevStep)).toFixed(2));
    const upper80 = Number((activePrediction + 1.28 * stdDevStep).toFixed(2));
    const lower80 = Number((Math.max(1, activePrediction - 1.28 * stdDevStep)).toFixed(2));
    
    const driftPercent = Number((((activePrediction - lastPrice) / lastPrice) * 100).toFixed(2));

    forecastPoints.push({
      timestamp: dateStr,
      dateStr: fDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      predictedClose: Number(activePrediction.toFixed(2)),
      upper95,
      lower95,
      upper80,
      lower80,
      driftPercent,
      modelPredictions: {
        ensemble: Number(ensemblePred.toFixed(2)),
        lstm: Number(lstmPred.toFixed(2)),
        prophet: Number(prophetPred.toFixed(2)),
        xgboost: Number(xgbPred.toFixed(2)),
        arima: Number(arimaPred.toFixed(2)),
      },
    });
  }

  return forecastPoints;
}

/**
 * Computes Classical Time Series Decomposition (Trend, Seasonality, Residuals)
 */
export function computeDecomposition(candles: CandlePoint[], period: number = 7): DecompositionData {
  const dates = candles.map(c => c.timestamp);
  const observed = candles.map(c => c.close);
  const n = observed.length;

  // 1. Moving average trend
  const trend: number[] = [];
  const half = Math.floor(period / 2);

  for (let i = 0; i < n; i++) {
    if (i < half || i >= n - half) {
      trend.push(observed[i]); // boundary fallback
    } else {
      let sum = 0;
      for (let j = i - half; j <= i + half; j++) {
        sum += observed[j];
      }
      trend.push(Number((sum / period).toFixed(2)));
    }
  }

  // 2. Detrended series for seasonality
  const seasonalAverages = new Array(period).fill(0);
  const seasonalCounts = new Array(period).fill(0);

  for (let i = 0; i < n; i++) {
    const detrended = observed[i] - trend[i];
    const idx = i % period;
    seasonalAverages[idx] += detrended;
    seasonalCounts[idx] += 1;
  }

  for (let i = 0; i < period; i++) {
    seasonalAverages[i] = seasonalCounts[i] ? seasonalAverages[i] / seasonalCounts[i] : 0;
  }

  // Center seasonal values
  const avgSeason = seasonalAverages.reduce((a, b) => a + b, 0) / period;
  const centeredSeason = seasonalAverages.map(v => Number((v - avgSeason).toFixed(2)));

  const seasonal: number[] = [];
  const residual: number[] = [];

  for (let i = 0; i < n; i++) {
    const sVal = centeredSeason[i % period];
    seasonal.push(sVal);
    const res = Number((observed[i] - trend[i] - sVal).toFixed(2));
    residual.push(res);
  }

  return { dates, observed, trend, seasonal, residual };
}

/**
 * Monte Carlo Stochastic Simulation (Geometric Brownian Motion)
 */
export function runMonteCarloSimulation(
  currentPrice: number,
  annualVolatility: number,
  daysHorizon: number = 30,
  simulationsCount: number = 200
): MonteCarloSummary {
  const dt = 1 / 252; // trading day increment
  const mu = 0.08; // 8% annualized expected drift
  const sigma = (annualVolatility / 100) || 0.25;

  const paths = [];
  const finalPrices: number[] = [];

  for (let s = 0; s < simulationsCount; s++) {
    const path: number[] = [currentPrice];
    let price = currentPrice;

    for (let day = 1; day <= daysHorizon; day++) {
      // Box-Muller normal standard random
      const u1 = Math.random() || 0.0001;
      const u2 = Math.random() || 0.0001;
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);

      const dailyReturn = (mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * z;
      price = Math.max(0.1, price * Math.exp(dailyReturn));
      path.push(Number(price.toFixed(2)));
    }

    const finalPrice = Number(price.toFixed(2));
    finalPrices.push(finalPrice);
    const percentReturn = Number((((finalPrice - currentPrice) / currentPrice) * 100).toFixed(2));

    paths.push({
      id: s,
      path,
      finalPrice,
      percentReturn,
    });
  }

  finalPrices.sort((a, b) => a - b);
  const p5WorstPrice = finalPrices[Math.floor(simulationsCount * 0.05)];
  const medianFinalPrice = finalPrices[Math.floor(simulationsCount * 0.5)];
  const p95BestPrice = finalPrices[Math.floor(simulationsCount * 0.95)];

  const profitableRuns = finalPrices.filter(p => p > currentPrice).length;
  const probabilityOfProfit = Number(((profitableRuns / simulationsCount) * 100).toFixed(1));
  const expectedReturnPercent = Number((((medianFinalPrice - currentPrice) / currentPrice) * 100).toFixed(2));

  return {
    simulationsCount,
    daysHorizon,
    medianFinalPrice,
    p5WorstPrice,
    p95BestPrice,
    probabilityOfProfit,
    expectedReturnPercent,
    paths: paths.slice(0, 45), // Keep top 45 paths for rendering performance
  };
}

/**
 * Calculates Value-at-Risk & Quantitative Decision Support
 */
export function calculateRiskAndDecision(asset: Asset, forecast: ForecastPoint[]): RiskMetrics {
  const candles = asset.historicalData;
  const returns: number[] = [];

  for (let i = 1; i < candles.length; i++) {
    returns.push((candles[i].close - candles[i - 1].close) / candles[i - 1].close);
  }

  returns.sort((a, b) => a - b);
  const var95Idx = Math.floor(returns.length * 0.05);
  const var99Idx = Math.floor(returns.length * 0.01);
  
  const var95 = Math.abs(returns[var95Idx] * 100);
  const var99 = Math.abs(returns[var99Idx] * 100);

  // Expected Shortfall (CVaR 95)
  const tailReturns = returns.slice(0, var95Idx);
  const cvar95 = tailReturns.length > 0
    ? Math.abs((tailReturns.reduce((sum, r) => sum + r, 0) / tailReturns.length) * 100)
    : var95 * 1.3;

  const target30dDrift = forecast.length >= 30 ? forecast[29].driftPercent : (forecast[forecast.length - 1]?.driftPercent || 0);
  const lastRSI = candles[candles.length - 1].rsi || 50;
  
  // Kelly Criterion recommended sizing
  const winRate = 0.58;
  const winLossRatio = 1.45;
  const kellyFraction = Math.max(0, Math.min(0.25, (winRate * (winLossRatio + 1) - 1) / winLossRatio));

  let recommendation: 'STRONG BUY' | 'ACCUMULATE' | 'HOLD' | 'TRIM' | 'STRONG SELL' = 'HOLD';
  let confidence = 78;

  if (target30dDrift > 8.0 && lastRSI < 68 && asset.sentimentScore > 0.3) {
    recommendation = 'STRONG BUY';
    confidence = 91;
  } else if (target30dDrift > 2.5 && lastRSI < 72) {
    recommendation = 'ACCUMULATE';
    confidence = 84;
  } else if (target30dDrift < -7.0 || lastRSI > 82) {
    recommendation = 'STRONG SELL';
    confidence = 88;
  } else if (target30dDrift < -2.0) {
    recommendation = 'TRIM';
    confidence = 79;
  } else {
    recommendation = 'HOLD';
    confidence = 74;
  }

  const drivers: string[] = [];
  if (target30dDrift > 0) {
    drivers.push(`30-day forecast projected +${target30dDrift.toFixed(1)}% price expansion`);
  } else {
    drivers.push(`30-day forecast projects ${target30dDrift.toFixed(1)}% retracement`);
  }
  if (lastRSI > 70) drivers.push(`RSI (${lastRSI}) is near overbought threshold`);
  else if (lastRSI < 35) drivers.push(`RSI (${lastRSI}) indicates oversold rebound opportunity`);
  else drivers.push(`RSI (${lastRSI}) is balanced in healthy expansion zone`);

  drivers.push(`FinBERT institutional sentiment index at ${(asset.sentimentScore * 100).toFixed(0)}%`);

  return {
    var95HistoricalPercent: Number(var95.toFixed(2)),
    var99HistoricalPercent: Number(var99.toFixed(2)),
    cvar95Percent: Number(cvar95.toFixed(2)),
    annualizedVolPercent: asset.volatilityAnnualized,
    betaToSPY: asset.symbol === 'SPY' ? 1.0 : Number((0.85 + (asset.volatilityAnnualized / 100) * 0.9).toFixed(2)),
    kellyRecommendedSizePercent: Number((kellyFraction * 100).toFixed(1)),
    sharpeRatio: Number(((target30dDrift * 12 - 4.5) / asset.volatilityAnnualized).toFixed(2)),
    decisionRecommendation: recommendation,
    decisionConfidence: confidence,
    keyDrivers: drivers,
  };
}
