import React, { useState, useMemo } from 'react';
import { BacktestSettings, CandlePoint, MLModelType } from '../../types/market';
import { runBacktest } from '../../utils/backtestEngine';
import {
  Sparkles,
  TrendingUp,
  RotateCcw,
  ShieldAlert,
  Sliders,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  ListOrdered,
} from 'lucide-react';

interface BacktestLabProps {
  candles: CandlePoint[];
  symbol: string;
}

export const BacktestLab: React.FC<BacktestLabProps> = ({ candles, symbol }) => {
  const [settings, setSettings] = useState<BacktestSettings>({
    initialCapital: 100000,
    modelThresholdBuy: 1.5,
    modelThresholdSell: 1.0,
    stopLossPercent: 5.0,
    takeProfitPercent: 12.0,
    selectedModel: 'ensemble',
    allowShort: false,
    lookbackDays: 180,
  });

  const backtestResults = useMemo(() => {
    return runBacktest(candles, settings);
  }, [candles, settings]);

  const width = 800;
  const height = 240;

  // Equity Curve Scales
  const { minVal, maxVal } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;

    backtestResults.equityCurve.forEach(pt => {
      if (pt.portfolioValue < min) min = pt.portfolioValue;
      if (pt.benchmarkValue < min) min = pt.benchmarkValue;
      if (pt.portfolioValue > max) max = pt.portfolioValue;
      if (pt.benchmarkValue > max) max = pt.benchmarkValue;
    });

    const margin = (max - min) * 0.08 || 1000;
    return { minVal: min - margin, maxVal: max + margin };
  }, [backtestResults]);

  const getY = (val: number) => {
    return height - 20 - ((val - minVal) / (maxVal - minVal)) * (height - 40);
  };

  const getX = (idx: number) => {
    const n = backtestResults.equityCurve.length;
    return 15 + (idx / (n - 1 || 1)) * (width - 45);
  };

  const portfolioPath = useMemo(() => {
    let path = '';
    backtestResults.equityCurve.forEach((pt, idx) => {
      const x = getX(idx);
      const y = getY(pt.portfolioValue);
      path += path ? ` L ${x} ${y}` : `M ${x} ${y}`;
    });
    return path;
  }, [backtestResults, minVal, maxVal]);

  const benchmarkPath = useMemo(() => {
    let path = '';
    backtestResults.equityCurve.forEach((pt, idx) => {
      const x = getX(idx);
      const y = getY(pt.benchmarkValue);
      path += path ? ` L ${x} ${y}` : `M ${x} ${y}`;
    });
    return path;
  }, [backtestResults, minVal, maxVal]);

  const isStrategyBeating = backtestResults.totalReturnPercent > backtestResults.benchmarkReturnPercent;

  return (
    <div className="space-y-4">
      {/* Configuration & Controls */}
      <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <span>Quantitative ML Strategy Backtester ({symbol})</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulate algorithmic trading decisions driven by machine learning predictive signals
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
            <span>Capital:</span>
            <strong className="text-emerald-400 font-bold">
              ${settings.initialCapital.toLocaleString()}
            </strong>
          </div>
        </div>

        {/* Strategy Parameters Form */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Buy Signal Threshold */}
          <div className="rounded border border-slate-800 bg-[#0F0F12] p-2.5">
            <label className="text-[11px] font-mono text-slate-500 uppercase block mb-1">
              Buy Drift Threshold
            </label>
            <div className="flex items-center justify-between">
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="10"
                value={settings.modelThresholdBuy}
                onChange={e =>
                  setSettings(s => ({ ...s, modelThresholdBuy: parseFloat(e.target.value) || 1 }))
                }
                className="w-20 rounded border border-slate-800 bg-[#0A0A0B] px-2 py-1 text-xs font-mono text-emerald-400 focus:border-emerald-500 focus:outline-none"
              />
              <span className="text-xs font-mono text-slate-500">% projected</span>
            </div>
          </div>

          {/* Sell Signal Threshold */}
          <div className="rounded border border-slate-800 bg-[#0F0F12] p-2.5">
            <label className="text-[11px] font-mono text-slate-500 uppercase block mb-1">
              Sell Drift Threshold
            </label>
            <div className="flex items-center justify-between">
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="10"
                value={settings.modelThresholdSell}
                onChange={e =>
                  setSettings(s => ({ ...s, modelThresholdSell: parseFloat(e.target.value) || 1 }))
                }
                className="w-20 rounded border border-slate-800 bg-[#0A0A0B] px-2 py-1 text-xs font-mono text-rose-400 focus:border-rose-500 focus:outline-none"
              />
              <span className="text-xs font-mono text-slate-500">% projected</span>
            </div>
          </div>

          {/* Stop Loss % */}
          <div className="rounded border border-slate-800 bg-[#0F0F12] p-2.5">
            <label className="text-[11px] font-mono text-slate-500 uppercase block mb-1">
              Stop Loss Cut
            </label>
            <div className="flex items-center justify-between">
              <input
                type="number"
                step="1"
                min="1"
                max="25"
                value={settings.stopLossPercent}
                onChange={e =>
                  setSettings(s => ({ ...s, stopLossPercent: parseFloat(e.target.value) || 5 }))
                }
                className="w-20 rounded border border-slate-800 bg-[#0A0A0B] px-2 py-1 text-xs font-mono text-rose-400 focus:border-rose-500 focus:outline-none"
              />
              <span className="text-xs font-mono text-slate-500">% stop</span>
            </div>
          </div>

          {/* Take Profit % */}
          <div className="rounded border border-slate-800 bg-[#0F0F12] p-2.5">
            <label className="text-[11px] font-mono text-slate-500 uppercase block mb-1">
              Take Profit Target
            </label>
            <div className="flex items-center justify-between">
              <input
                type="number"
                step="1"
                min="2"
                max="50"
                value={settings.takeProfitPercent}
                onChange={e =>
                  setSettings(s => ({ ...s, takeProfitPercent: parseFloat(e.target.value) || 10 }))
                }
                className="w-20 rounded border border-slate-800 bg-[#0A0A0B] px-2 py-1 text-xs font-mono text-emerald-400 focus:border-emerald-500 focus:outline-none"
              />
              <span className="text-xs font-mono text-slate-500">% target</span>
            </div>
          </div>

          {/* Lookback Days */}
          <div className="rounded border border-slate-800 bg-[#0F0F12] p-2.5">
            <label className="text-[11px] font-mono text-slate-500 uppercase block mb-1">
              Historical Window
            </label>
            <select
              value={settings.lookbackDays}
              onChange={e => setSettings(s => ({ ...s, lookbackDays: parseInt(e.target.value) }))}
              className="w-full rounded border border-slate-800 bg-[#0A0A0B] px-2 py-1 text-xs font-mono text-slate-200 focus:border-emerald-500 focus:outline-none"
            >
              <option value="60">60 Days (2 Months)</option>
              <option value="120">120 Days (4 Months)</option>
              <option value="180">180 Days (6 Months)</option>
              <option value="240">240 Days (Max)</option>
            </select>
          </div>
        </div>
      </div>

      {/* KPI Performance Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-800 bg-[#121217] p-4 shadow-lg">
          <div className="text-[10px] font-mono text-slate-500 uppercase">ML Strategy Return</div>
          <div
            className={`text-lg font-bold font-mono mt-0.5 ${
              backtestResults.totalReturnPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {backtestResults.totalReturnPercent >= 0 ? '+' : ''}
            {backtestResults.totalReturnPercent}%
          </div>
          <div className="text-[10px] text-slate-500">
            Final: ${(settings.initialCapital * (1 + backtestResults.totalReturnPercent / 100)).toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#121217] p-4 shadow-lg">
          <div className="text-[10px] font-mono text-slate-500 uppercase">Benchmark Hold</div>
          <div className="text-lg font-bold font-mono text-slate-300 mt-0.5">
            {backtestResults.benchmarkReturnPercent >= 0 ? '+' : ''}
            {backtestResults.benchmarkReturnPercent}%
          </div>
          <div className="text-[10px] text-slate-500">Passive holding baseline</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#121217] p-4 shadow-lg">
          <div className="text-[10px] font-mono text-slate-500 uppercase">Strategy Alpha</div>
          <div
            className={`text-lg font-bold font-mono mt-0.5 ${
              backtestResults.annualizedAlpha >= 0 ? 'text-cyan-400' : 'text-rose-400'
            }`}
          >
            {backtestResults.annualizedAlpha >= 0 ? '+' : ''}
            {backtestResults.annualizedAlpha}%
          </div>
          <div className="text-[10px] text-slate-500">Excess return vs index</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#121217] p-4 shadow-lg">
          <div className="text-[10px] font-mono text-slate-500 uppercase">Sharpe Ratio</div>
          <div className="text-lg font-bold font-mono text-emerald-400 mt-0.5">
            {backtestResults.sharpeRatio}
          </div>
          <div className="text-[10px] text-slate-500">Risk-adjusted metric</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#121217] p-4 shadow-lg">
          <div className="text-[10px] font-mono text-slate-500 uppercase">Max Drawdown</div>
          <div className="text-lg font-bold font-mono text-rose-400 mt-0.5">
            -{backtestResults.maxDrawdownPercent}%
          </div>
          <div className="text-[10px] text-slate-500">Peak-to-trough drop</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#121217] p-4 shadow-lg">
          <div className="text-[10px] font-mono text-slate-500 uppercase">Win Rate</div>
          <div className="text-lg font-bold font-mono text-indigo-400 mt-0.5">
            {backtestResults.winRatePercent}%
          </div>
          <div className="text-[10px] text-slate-500">
            {backtestResults.winningTrades}W / {backtestResults.losingTrades}L ({backtestResults.totalTrades} trades)
          </div>
        </div>
      </div>

      {/* Equity Curve Chart */}
      <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
        <div className="mb-2 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-4 rounded bg-emerald-400"></span>
              <span className="font-semibold text-white">ML Forecast Strategy</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-4 rounded bg-slate-600"></span>
              <span className="text-slate-400">Benchmark Asset</span>
            </div>
          </div>
          <span className="text-slate-500">
            Initial: ${settings.initialCapital.toLocaleString()}
          </span>
        </div>

        <div className="relative w-full rounded-lg bg-[#0A0A0B] border border-slate-800 overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block">
            {/* Benchmark line */}
            <path d={benchmarkPath} stroke="#475569" strokeWidth="1.6" strokeDasharray="3 3" fill="none" />
            {/* ML Strategy line */}
            <path d={portfolioPath} stroke="#10b981" strokeWidth="2.4" fill="none" />
          </svg>
        </div>
      </div>

      {/* Trade Execution Log */}
      <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
        <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <ListOrdered className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">Algorithmic Trade Executions</h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Profit Factor: <strong className="text-emerald-400">{backtestResults.profitFactor}</strong>
          </span>
        </div>

        {backtestResults.trades.length === 0 ? (
          <div className="p-6 text-center text-xs font-mono text-slate-500">
            No trades executed in this window with the selected drift thresholds.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-64 scrollbar-none rounded border border-slate-800">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-slate-800 bg-[#0A0A0B] text-slate-400">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Entry</th>
                  <th className="py-2.5 px-3">Exit</th>
                  <th className="py-2.5 px-3">Hold Time</th>
                  <th className="py-2.5 px-3">PnL ($)</th>
                  <th className="py-2.5 px-3">Return</th>
                  <th className="py-2.5 px-3">Exit Trigger</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-[#0F0F12] text-slate-300">
                {backtestResults.trades.map(trade => {
                  const isProfit = trade.pnl >= 0;

                  return (
                    <tr key={trade.id} className="hover:bg-slate-850/40">
                      <td className="py-2 px-3 text-slate-400">{trade.date}</td>
                      <td className="py-2 px-3">
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                          {trade.type}
                        </span>
                      </td>
                      <td className="py-2 px-3">${trade.entryPrice.toFixed(2)}</td>
                      <td className="py-2 px-3">${trade.exitPrice.toFixed(2)}</td>
                      <td className="py-2 px-3 text-slate-400">{trade.holdingDays}d</td>
                      <td
                        className={`py-2 px-3 font-semibold ${
                          isProfit ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isProfit ? '+' : ''}${trade.pnl.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td
                        className={`py-2 px-3 font-semibold ${
                          isProfit ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isProfit ? '+' : ''}{trade.pnlPercent}%
                      </td>
                      <td className="py-2 px-3 text-slate-400 truncate max-w-[200px]">
                        {trade.reason}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
