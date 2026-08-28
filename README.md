# TrendLens – Market Prediction & Quantitative Intelligence Dashboard

TrendLens is an enterprise-grade financial market intelligence and quantitative forecasting application. It provides real-time market data visualization, ensemble machine learning price forecasting (LSTM, XGBoost, Prophet, ARIMA, and Stacking Ensembles), risk analytics (Value at Risk, Conditional VaR, Monte Carlo simulations), backtesting engines, and RESTful API architecture inspection.

---

## 🌟 Key Features

### 1. 📈 Interactive Financial Charting
- **Candlestick & Line Charting**: High-precision SVG rendering with volume bars, Moving Averages (SMA 20, SMA 50, EMA 20, Bollinger Bands).
- **Forecast Overlays**: Visual projection cones with confidence intervals (80%, 95%, 99%).
- **Technical Indicators**: Dedicated oscillators including Relative Strength Index (RSI 14) and MACD (Moving Average Convergence Divergence) with signal and histogram bars.
- **Time-Series Decomposition**: Visual extraction of Trend, Seasonality, and Residual components.

### 2. 🧠 Multi-Model Predictive Machine Learning
- **Ensemble Stacking**: Loss-weighted ensemble combining all base models for reduced variance and superior directional accuracy.
- **LSTM Neural Network**: Deep learning sequence model with self-attention mechanism trained on sequential OHLCV windows.
- **XGBoost Regressor**: Gradient-boosted decision trees incorporating technical indicators, volatility, and order flow metrics.
- **Prophet & ARIMA**: Statistical time-series decomposition for trend changepoint detection and autoregressive forecasting.
- **Model Comparison Matrix**: Real-time evaluation of RMSE, MAE, MAPE, Directional Accuracy (%), and Information Ratio.

### 3. 🎲 Monte Carlo & Risk Management Engine
- **Stochastic Path Simulations**: Geometric Brownian Motion (GBM) with drift and volatility shock scenarios across 1,000 iterations.
- **Outcome Distributions**: 5th percentile (worst-case), 50th percentile (median), and 95th percentile (best-case) price paths with Win Probability calculation.
- **Quantitative Risk Metrics**: Value at Risk (VaR 95% / 99%), Conditional VaR (Expected Shortfall), Maximum Drawdown, Sharpe Ratio, and Sortino Ratio.

### 4. 🧪 Quantitative Strategy Backtester
- **Algorithmic Simulation**: Test ML-driven trading signals against historical market bars.
- **Configurable Strategy Parameters**: Buy/sell projected drift thresholds, stop-loss percentages, and take-profit targets.
- **Performance Benchmarking**: Strategy alpha, equity curves, win rate, profit factor, and complete algorithmic trade logs.

### 5. 🎛️ Model Tuning Lab
- **Hyperparameter Optimization**: Interactive adjustments for lookback sequence length, forecast horizons (7–90 days), and confidence bounds.
- **Live Optimization Terminal**: Real-time mock GPU training telemetry and validation loss logs.

### 6. 🌐 RESTful Flask API Explorer
- **Interactive API Console**: Test RESTful prediction endpoints (`/api/v1/predict`, `/api/v1/models/compare`, `/api/v1/backtest`, `/api/v1/risk/var`, `/api/v1/monte-carlo`).
- **cURL Code Generator**: Instant one-click copyable cURL commands and JSON payload inspector.
- **Production Architecture Spec**: Complete Python Flask 3.0 / PyTorch / XGBoost microservice architecture reference code.

### 7. 🔔 Alerts & Data Export
- **Custom Price & Forecast Alerts**: Set multi-condition triggers with visual notifications.
- **Multi-Format Export**: Download historical OHLCV + technical indicators (CSV), forecast distributions (JSON), or executive intelligence briefs (Markdown).

---

## 🛠️ Technology Stack

- **Frontend Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (Tailwind CSS `@import "tailwindcss"`)
- **Design System**: Tailored dark theme (`#0A0A0B`, `#0F0F12`, `#121217`) with emerald/cyan/indigo/rose data visualizations
- **Icons**: `lucide-react`
- **Animations & FX**: `motion` (Framer Motion) & `canvas-confetti`

---

## 📁 Project Structure

```
├── metadata.json              # Applet metadata and capabilities
├── package.json               # Project dependencies and scripts
├── index.html                 # HTML entry point with OpenGraph tags
├── src/
│   ├── main.tsx               # React application root mount
│   ├── App.tsx                # Main application dashboard controller
│   ├── index.css              # Global styling with Tailwind CSS
│   ├── types/
│   │   └── market.ts          # TypeScript interfaces and data models
│   ├── data/
│   │   └── mockMarketData.ts  # Pre-computed market series, assets & ML data
│   ├── utils/
│   │   └── quantitative.ts    # Financial indicators, VaR & Monte Carlo math
│   └── components/
│       ├── Navbar.tsx         # Top navigation and asset switcher
│       ├── LiveTickerStrip.tsx# Streaming ticker price bar
│       ├── dashboard/         # Dashboard metric and summary cards
│       │   ├── AssetSelector.tsx
│       │   ├── ForecastSummaryCard.tsx
│       │   ├── ModelComparisonPanel.tsx
│       │   ├── RiskVaRCard.tsx
│       │   ├── FeatureImportance.tsx
│       │   └── SentimentFeed.tsx
│       ├── charts/            # High-performance SVG visualizers
│       │   ├── MainMarketChart.tsx
│       │   ├── IndicatorSubChart.tsx
│       │   ├── DecompositionChart.tsx
│       │   └── MonteCarloChart.tsx
│       ├── workbench/         # Interactive labs & backtesting
│       │   ├── BacktestLab.tsx
│       │   └── ModelTuningLab.tsx
│       ├── api/               # API architecture and console
│       │   └── FlaskApiExplorer.tsx
│       └── alerts/            # Modals for alerts & data export
│           ├── AlertsManagerModal.tsx
│           └── ExportModal.tsx
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### Installation

1. Clone or download the repository:
   ```bash
   git clone <repository-url>
   cd trendlens-market-dashboard
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:3000`.

### Production Build

To compile a production-ready build:
```bash
npm run build
```

To preview the production build locally:
```bash
npm run preview
```

---

## 📊 Supported Assets
- **Equities / Tech**: NVIDIA (NVDA), Apple (AAPL), Microsoft (MSFT), Tesla (TSLA)
- **Digital Assets**: Bitcoin (BTC/USD), Ethereum (ETH/USD), Solana (SOL/USD)
- **Indices & Commodities**: S&P 500 ETF (SPY), Gold (GLD), Crude Oil (WTI)

---

## 📄 License
This project is licensed under the MIT License.
