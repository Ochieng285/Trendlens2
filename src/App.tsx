/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { INITIAL_ASSETS } from './data/assetsData';
import { Asset, MLModelType, PriceAlert } from './types/market';
import { generateForecast, runMonteCarloSimulation, calculateRiskAndDecision } from './utils/mlEngine';
import { enrichCandlesWithIndicators } from './utils/technicalIndicators';
import { Navbar, ActiveTab } from './components/Navbar';
import { LiveTickerStrip } from './components/LiveTickerStrip';
import { MainMarketChart } from './components/charts/MainMarketChart';
import { IndicatorSubChart } from './components/charts/IndicatorSubChart';
import { DecompositionChart } from './components/charts/DecompositionChart';
import { MonteCarloChart } from './components/charts/MonteCarloChart';
import { AssetSelector } from './components/dashboard/AssetSelector';
import { ForecastSummaryCard } from './components/dashboard/ForecastSummaryCard';
import { ModelComparisonPanel } from './components/dashboard/ModelComparisonPanel';
import { FeatureImportance } from './components/dashboard/FeatureImportance';
import { SentimentFeed } from './components/dashboard/SentimentFeed';
import { RiskVaRCard } from './components/dashboard/RiskVaRCard';
import { ModelTuningLab } from './components/workbench/ModelTuningLab';
import { BacktestLab } from './components/workbench/BacktestLab';
import { FlaskApiExplorer } from './components/api/FlaskApiExplorer';
import { AlertsManagerModal } from './components/alerts/AlertsManagerModal';
import { ExportModal } from './components/alerts/ExportModal';

export default function App() {
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('NVDA');
  const [selectedModel, setSelectedModel] = useState<MLModelType>('ensemble');
  const [activeTab, setActiveTab] = useState<ActiveTab>('terminal');
  const [horizonDays, setHorizonDays] = useState<number>(30);
  const [lookbackDays, setLookbackDays] = useState<number>(180);
  const [isLiveStreaming, setIsLiveStreaming] = useState<boolean>(true);
  const [lastUpdatedSymbol, setLastUpdatedSymbol] = useState<string | null>(null);

  // Modals
  const [isAlertsOpen, setIsAlertsOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [alerts, setAlerts] = useState<PriceAlert[]>([
    {
      id: 'alt-1',
      symbol: 'NVDA',
      targetPrice: 140.0,
      condition: 'ABOVE',
      currentValue: 128.45,
      createdDate: '2026-08-25',
      triggered: false,
      notes: 'Breakout above 52W high target',
    },
    {
      id: 'alt-2',
      symbol: 'BTC/USD',
      targetPrice: 65000.0,
      condition: 'ABOVE',
      currentValue: 61200.0,
      createdDate: '2026-08-25',
      triggered: false,
      notes: 'Bullish momentum breakout',
    },
  ]);

  const [toastNotification, setToastNotification] = useState<string | null>(null);

  // Active Asset
  const currentAsset = useMemo(() => {
    return assets.find(a => a.symbol === selectedSymbol) || assets[0];
  }, [assets, selectedSymbol]);

  // Generate Forecast based on current asset & selected model
  const forecast = useMemo(() => {
    return generateForecast(currentAsset.historicalData, horizonDays, selectedModel);
  }, [currentAsset.historicalData, horizonDays, selectedModel]);

  // Monte Carlo Simulation
  const monteCarlo = useMemo(() => {
    return runMonteCarloSimulation(currentAsset.price, currentAsset.volatilityAnnualized, horizonDays, 250);
  }, [currentAsset.price, currentAsset.volatilityAnnualized, horizonDays]);

  // Risk & Decision Support
  const riskMetrics = useMemo(() => {
    return calculateRiskAndDecision(currentAsset, forecast);
  }, [currentAsset, forecast]);

  // Simulated Live Price Streaming Tick Engine
  useEffect(() => {
    if (!isLiveStreaming) return;

    const interval = setInterval(() => {
      setAssets(prevAssets => {
        return prevAssets.map(asset => {
          // Update selected asset or randomly another asset with 70% probability
          const shouldUpdate = asset.symbol === selectedSymbol || Math.random() < 0.4;
          if (!shouldUpdate) return asset;

          const tickDrift = (Math.random() - 0.49) * 0.003;
          const newPrice = Math.max(0.1, Number((asset.price * (1 + tickDrift)).toFixed(2)));
          const deltaPrice = Number((newPrice - asset.price).toFixed(2));

          const hist = [...asset.historicalData];
          if (hist.length > 0) {
            const lastCandle = { ...hist[hist.length - 1] };
            lastCandle.close = newPrice;
            if (newPrice > lastCandle.high) lastCandle.high = newPrice;
            if (newPrice < lastCandle.low) lastCandle.low = newPrice;
            hist[hist.length - 1] = lastCandle;
          }

          const enrichedHist = enrichCandlesWithIndicators(hist);
          const prevDayClose = enrichedHist[enrichedHist.length - 2]?.close || newPrice;
          const change24h = Number((newPrice - prevDayClose).toFixed(2));
          const change24hPercent = Number(((change24h / prevDayClose) * 100).toFixed(2));

          if (asset.symbol === selectedSymbol) {
            setLastUpdatedSymbol(asset.symbol);
            setTimeout(() => setLastUpdatedSymbol(null), 800);
          }

          return {
            ...asset,
            price: newPrice,
            change24h,
            change24hPercent,
            historicalData: enrichedHist,
          };
        });
      });
    }, 2800);

    return () => clearInterval(interval);
  }, [isLiveStreaming, selectedSymbol]);

  // Check alert triggers
  useEffect(() => {
    alerts.forEach(alert => {
      if (alert.triggered) return;
      if (alert.symbol === currentAsset.symbol) {
        let isBreached = false;
        if (alert.condition === 'ABOVE' && currentAsset.price >= alert.targetPrice) {
          isBreached = true;
        } else if (alert.condition === 'BELOW' && currentAsset.price <= alert.targetPrice) {
          isBreached = true;
        }

        if (isBreached) {
          setAlerts(prev =>
            prev.map(a => (a.id === alert.id ? { ...a, triggered: true } : a))
          );
          setToastNotification(
            `🚨 Alert Triggered: ${alert.symbol} reached target price $${alert.targetPrice} (${alert.notes})`
          );
          setTimeout(() => setToastNotification(null), 6000);
        }
      }
    });
  }, [currentAsset.price, currentAsset.symbol, alerts]);

  const handleAddAlert = (newAlertData: Omit<PriceAlert, 'id' | 'createdDate' | 'triggered'>) => {
    const newAlert: PriceAlert = {
      ...newAlertData,
      id: `alt-${Date.now()}`,
      createdDate: new Date().toISOString().split('T')[0],
      triggered: false,
    };
    setAlerts(prev => [newAlert, ...prev]);
    setToastNotification(`✓ Alert set for ${newAlert.symbol} at $${newAlert.targetPrice}`);
    setTimeout(() => setToastNotification(null), 4000);
  };

  const handleDeleteAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-300 antialiased flex flex-col font-sans selection:bg-emerald-500/20 selection:text-emerald-300">
      {/* 3-Zone Compliant Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isLiveStreaming={isLiveStreaming}
        setIsLiveStreaming={setIsLiveStreaming}
        onOpenAlerts={() => setIsAlertsOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        alertCount={alerts.filter(a => !a.triggered).length}
      />

      {/* Live Market Ticker Ribbon */}
      <LiveTickerStrip
        assets={assets}
        selectedSymbol={selectedSymbol}
        onSelectAsset={setSelectedSymbol}
        lastUpdatedSymbol={lastUpdatedSymbol}
      />

      {/* Toast Notification */}
      {toastNotification && (
        <div className="fixed bottom-4 right-4 z-50 rounded-lg border border-emerald-500/40 bg-[#121217] px-4 py-3 shadow-2xl backdrop-blur-md text-xs font-mono text-emerald-300 flex items-center gap-2">
          <span>{toastNotification}</span>
        </div>
      )}

      {/* Main Workspace Area */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-5 space-y-5">
        {/* Render Tab Content */}
        {activeTab === 'terminal' && (
          <div className="space-y-5">
            {/* Asset Selector & Header Bar */}
            <AssetSelector
              assets={assets}
              selectedSymbol={selectedSymbol}
              onSelectAsset={setSelectedSymbol}
            />

            {/* Forecast Horizons Card */}
            <ForecastSummaryCard
              forecast={forecast}
              currentPrice={currentAsset.price}
              selectedModel={selectedModel}
              symbol={currentAsset.symbol}
            />

            {/* Main Interactive Market Chart with ML Cone */}
            <MainMarketChart
              candles={currentAsset.historicalData}
              forecast={forecast}
              selectedModel={selectedModel}
              symbol={currentAsset.symbol}
              horizonDays={horizonDays}
            />

            {/* Oscillator Sub-Chart (RSI & MACD) */}
            <IndicatorSubChart candles={currentAsset.historicalData} />

            {/* ML Model Matrix Switcher */}
            <ModelComparisonPanel
              selectedModel={selectedModel}
              onSelectModel={setSelectedModel}
            />

            {/* Analytics Grid: Risk & Decision + Feature Importance + Sentiment */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {/* Risk & Value-at-Risk */}
              <div className="lg:col-span-1">
                <RiskVaRCard risk={riskMetrics} symbol={currentAsset.symbol} />
              </div>

              {/* Feature Importance */}
              <div className="lg:col-span-1">
                <FeatureImportance />
              </div>

              {/* FinBERT Sentiment Stream */}
              <div className="lg:col-span-1">
                <SentimentFeed symbol={currentAsset.symbol} />
              </div>
            </div>

            {/* Monte Carlo Fan Chart */}
            <MonteCarloChart
              monteCarlo={monteCarlo}
              currentPrice={currentAsset.price}
              symbol={currentAsset.symbol}
            />
          </div>
        )}

        {activeTab === 'workbench' && (
          <ModelTuningLab
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
            horizonDays={horizonDays}
            setHorizonDays={setHorizonDays}
            lookbackDays={lookbackDays}
            setLookbackDays={setLookbackDays}
            onRetrainComplete={() => {
              setToastNotification('✓ Neural network weights synchronized with inference worker!');
              setTimeout(() => setToastNotification(null), 4000);
            }}
          />
        )}

        {activeTab === 'decomposition' && (
          <DecompositionChart
            candles={currentAsset.historicalData}
            symbol={currentAsset.symbol}
          />
        )}

        {activeTab === 'backtest' && (
          <BacktestLab
            candles={currentAsset.historicalData}
            symbol={currentAsset.symbol}
          />
        )}

        {activeTab === 'api_hub' && <FlaskApiExplorer />}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-800 bg-[#0F0F12] py-4 text-center text-xs font-mono text-slate-500">
        TrendLens Predictive Analytics Engine • React • Flask RESTful API • PyTorch &amp; XGBoost
      </footer>

      {/* Modals */}
      <AlertsManagerModal
        isOpen={isAlertsOpen}
        onClose={() => setIsAlertsOpen(false)}
        alerts={alerts}
        onAddAlert={handleAddAlert}
        onDeleteAlert={handleDeleteAlert}
        symbol={currentAsset.symbol}
        currentPrice={currentAsset.price}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        asset={currentAsset}
        forecast={forecast}
      />
    </div>
  );
}
