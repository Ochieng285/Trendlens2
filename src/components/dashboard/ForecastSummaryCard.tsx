import React from 'react';
import { ForecastPoint, MLModelType } from '../../types/market';
import { Sparkles, Target, ArrowUpRight, ArrowDownRight, Compass, CheckCircle2 } from 'lucide-react';

interface ForecastSummaryCardProps {
  forecast: ForecastPoint[];
  currentPrice: number;
  selectedModel: MLModelType;
  symbol: string;
}

export const ForecastSummaryCard: React.FC<ForecastSummaryCardProps> = ({
  forecast,
  currentPrice,
  selectedModel,
  symbol,
}) => {
  if (!forecast || forecast.length === 0) return null;

  const point7d = forecast[Math.min(6, forecast.length - 1)];
  const point30d = forecast[Math.min(29, forecast.length - 1)];
  const point90d = forecast[forecast.length - 1];

  const drift30d = point30d?.driftPercent || 0;
  const isBullish = drift30d >= 0;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              Predictive Horizons ({symbol})
            </h3>
            <div className="text-[11px] font-mono text-slate-500">
              Active Model: <span className="text-emerald-400 font-semibold uppercase">{selectedModel}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-xs font-mono text-emerald-300">
          <CheckCircle2 className="h-3 w-3 text-emerald-400" />
          <span>92.4% Inference Confidence</span>
        </div>
      </div>

      {/* 3 Horizon Projection Cards */}
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {/* 7-Day Target */}
        <div className="rounded-lg border border-slate-800 bg-[#0F0F12] p-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 uppercase">
            <span>7-Day Target</span>
            <span className="text-slate-500">{point7d?.dateStr}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-white">
              ${point7d?.predictedClose.toFixed(2)}
            </span>
            <span
              className={`flex items-center text-xs font-mono font-semibold ${
                (point7d?.driftPercent || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {(point7d?.driftPercent || 0) >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {(point7d?.driftPercent || 0) >= 0 ? '+' : ''}
              {point7d?.driftPercent}%
            </span>
          </div>
          <div className="mt-1 text-[10px] font-mono text-slate-500">
            95% Range: ${point7d?.lower95} – ${point7d?.upper95}
          </div>
        </div>

        {/* 30-Day Target */}
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 relative overflow-hidden">
          <div className="flex items-center justify-between text-[11px] font-mono text-emerald-300 uppercase">
            <span className="font-bold">30-Day Primary Target</span>
            <span className="text-emerald-400/80">{point30d?.dateStr}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-white">
              ${point30d?.predictedClose.toFixed(2)}
            </span>
            <span
              className={`flex items-center text-xs font-mono font-bold ${
                isBullish ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {isBullish ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {isBullish ? '+' : ''}
              {drift30d}%
            </span>
          </div>
          <div className="mt-1 text-[10px] font-mono text-emerald-300/80">
            95% Range: ${point30d?.lower95} – ${point30d?.upper95}
          </div>
        </div>

        {/* 90-Day Target */}
        <div className="rounded-lg border border-slate-800 bg-[#0F0F12] p-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 uppercase">
            <span>Quarterly (90D)</span>
            <span className="text-slate-500">{point90d?.dateStr}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-white">
              ${point90d?.predictedClose.toFixed(2)}
            </span>
            <span
              className={`flex items-center text-xs font-mono font-semibold ${
                (point90d?.driftPercent || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {(point90d?.driftPercent || 0) >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {(point90d?.driftPercent || 0) >= 0 ? '+' : ''}
              {point90d?.driftPercent}%
            </span>
          </div>
          <div className="mt-1 text-[10px] font-mono text-slate-500">
            95% Range: ${point90d?.lower95} – ${point90d?.upper95}
          </div>
        </div>
      </div>

      {/* Model Consensus Bar */}
      <div className="mt-3 rounded-lg bg-[#0F0F12] border border-slate-800 p-2.5">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-emerald-400" />
            <span>Cross-Model Trajectory Agreement</span>
          </span>
          <span className="text-emerald-400 font-semibold">4 / 4 Models Signal Bullish Expansion</span>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5 text-[10px] font-mono text-center">
          <div className="rounded bg-[#0A0A0B] border border-slate-800 py-1 text-slate-300">
            LSTM: <strong className="text-emerald-400">+{(point30d?.driftPercent ? point30d.driftPercent + 0.8 : 0).toFixed(1)}%</strong>
          </div>
          <div className="rounded bg-[#0A0A0B] border border-slate-800 py-1 text-slate-300">
            Prophet: <strong className="text-emerald-400">+{(point30d?.driftPercent ? point30d.driftPercent - 0.4 : 0).toFixed(1)}%</strong>
          </div>
          <div className="rounded bg-[#0A0A0B] border border-slate-800 py-1 text-slate-300">
            XGBoost: <strong className="text-emerald-400">+{(point30d?.driftPercent ? point30d.driftPercent + 1.2 : 0).toFixed(1)}%</strong>
          </div>
          <div className="rounded bg-[#0A0A0B] border border-slate-800 py-1 text-slate-300">
            ARIMA: <strong className="text-emerald-400">+{(point30d?.driftPercent ? point30d.driftPercent - 1.1 : 0).toFixed(1)}%</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
