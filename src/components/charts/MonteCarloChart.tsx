import React, { useMemo } from 'react';
import { MonteCarloSummary } from '../../types/market';
import { Activity, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react';

interface MonteCarloChartProps {
  monteCarlo: MonteCarloSummary;
  currentPrice: number;
  symbol: string;
}

export const MonteCarloChart: React.FC<MonteCarloChartProps> = ({
  monteCarlo,
  currentPrice,
  symbol,
}) => {
  const width = 800;
  const height = 240;
  const days = monteCarlo.daysHorizon;

  // Min and max across all paths
  const { minVal, maxVal } = useMemo(() => {
    let min = currentPrice;
    let max = currentPrice;

    monteCarlo.paths.forEach(p => {
      p.path.forEach(val => {
        if (val < min) min = val;
        if (val > max) max = val;
      });
    });

    const margin = (max - min) * 0.08 || 5;
    return { minVal: Math.max(0.1, min - margin), maxVal: max + margin };
  }, [monteCarlo, currentPrice]);

  const getY = (val: number) => {
    return height - 20 - ((val - minVal) / (maxVal - minVal)) * (height - 40);
  };

  const getX = (dayIdx: number) => {
    return 15 + (dayIdx / (days || 1)) * (width - 55);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <span>Monte Carlo Simulation ({monteCarlo.simulationsCount} Stochastic Iterations)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Geometric Brownian Motion forecast for next {monteCarlo.daysHorizon} trading sessions
          </p>
        </div>

        {/* Probability Metric Pill */}
        <div className="flex items-center gap-2 rounded bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 text-xs font-mono text-emerald-300">
          <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
          <span>Win Probability: </span>
          <strong className="text-emerald-300">{monteCarlo.probabilityOfProfit}%</strong>
        </div>
      </div>

      {/* 3 Outcome Key Cards */}
      <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="rounded border border-rose-500/30 bg-rose-500/10 p-2.5">
          <div className="text-[10px] font-mono text-rose-300 uppercase">5th Percentile (Worst Case)</div>
          <div className="text-base font-bold font-mono text-rose-400 mt-0.5">
            ${monteCarlo.p5WorstPrice.toFixed(2)}
          </div>
          <div className="text-[10px] text-rose-400/80">
            {(((monteCarlo.p5WorstPrice - currentPrice) / currentPrice) * 100).toFixed(1)}% Max Retracement
          </div>
        </div>

        <div className="rounded border border-slate-800 bg-[#0F0F12] p-2.5">
          <div className="text-[10px] font-mono text-slate-500 uppercase">50th Percentile (Median)</div>
          <div className="text-base font-bold font-mono text-white mt-0.5">
            ${monteCarlo.medianFinalPrice.toFixed(2)}
          </div>
          <div className="text-[10px] text-slate-400">
            {monteCarlo.expectedReturnPercent >= 0 ? '+' : ''}
            {monteCarlo.expectedReturnPercent}% Expected Drift
          </div>
        </div>

        <div className="rounded border border-emerald-500/30 bg-emerald-500/10 p-2.5">
          <div className="text-[10px] font-mono text-emerald-300 uppercase">95th Percentile (Best Case)</div>
          <div className="text-base font-bold font-mono text-emerald-400 mt-0.5">
            ${monteCarlo.p95BestPrice.toFixed(2)}
          </div>
          <div className="text-[10px] text-emerald-400/80">
            +{(((monteCarlo.p95BestPrice - currentPrice) / currentPrice) * 100).toFixed(1)}% Upside Potential
          </div>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full rounded-lg bg-[#0A0A0B] border border-slate-800 overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block">
          {/* Baseline horizontal at current price */}
          <line
            x1={15}
            y1={getY(currentPrice)}
            x2={width - 40}
            y2={getY(currentPrice)}
            stroke="#475569"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text
            x={width - 5}
            y={getY(currentPrice) + 3}
            fill="#64748b"
            fontSize="8.5"
            fontFamily="monospace"
            textAnchor="end"
          >
            Start ${currentPrice.toFixed(2)}
          </text>

          {/* Stochastic paths */}
          {monteCarlo.paths.map(p => {
            let pathStr = '';
            p.path.forEach((val, idx) => {
              const x = getX(idx);
              const y = getY(val);
              pathStr += pathStr ? ` L ${x} ${y}` : `M ${x} ${y}`;
            });
            const isProfitable = p.finalPrice >= currentPrice;

            return (
              <path
                key={p.id}
                d={pathStr}
                stroke={isProfitable ? '#10b981' : '#f43f5e'}
                strokeWidth="1"
                fill="none"
                opacity={0.18}
              />
            );
          })}

          {/* Median trajectory emphasis */}
          <line
            x1={getX(0)}
            y1={getY(currentPrice)}
            x2={getX(days)}
            y2={getY(monteCarlo.medianFinalPrice)}
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
        </svg>
      </div>
    </div>
  );
};
