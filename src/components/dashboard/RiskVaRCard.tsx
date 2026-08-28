import React from 'react';
import { RiskMetrics } from '../../types/market';
import { ShieldCheck, AlertTriangle, CheckCircle, Scale, Zap, Info } from 'lucide-react';

interface RiskVaRCardProps {
  risk: RiskMetrics;
  symbol: string;
}

export const RiskVaRCard: React.FC<RiskVaRCardProps> = ({ risk, symbol }) => {
  const getRecommendationBadge = (rec: string) => {
    switch (rec) {
      case 'STRONG BUY':
        return 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold';
      case 'ACCUMULATE':
        return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/40 font-semibold';
      case 'HOLD':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/40 font-semibold';
      case 'TRIM':
        return 'bg-rose-500/10 text-rose-300 border-rose-500/40 font-semibold';
      case 'STRONG SELL':
        return 'bg-rose-600 text-white border-rose-500 font-bold';
      default:
        return 'bg-slate-800 text-slate-200 border-slate-700';
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
      <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-amber-500/20 border border-amber-500/40 text-amber-400">
            <Scale className="h-3.5 w-3.5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              Quantitative Risk & Decision Support
            </h3>
            <p className="text-[11px] text-slate-500">Parametric Value-at-Risk & automated signal</p>
          </div>
        </div>

        {/* Decision Action Pill */}
        <div
          className={`flex items-center gap-1.5 rounded px-3 py-1 text-xs border font-mono tracking-wide ${getRecommendationBadge(
            risk.decisionRecommendation
          )}`}
        >
          <Zap className="h-3.5 w-3.5" />
          <span>{risk.decisionRecommendation}</span>
        </div>
      </div>

      {/* 4 Quantitative Risk Metrics */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded border border-slate-800 bg-[#0F0F12] p-2.5">
          <div className="text-[10px] font-mono text-slate-500 uppercase">1-Day 95% VaR</div>
          <div className="text-base font-bold font-mono text-rose-400 mt-0.5">
            -{risk.var95HistoricalPercent}%
          </div>
          <div className="text-[10px] text-slate-500">Max loss at 95% confidence</div>
        </div>

        <div className="rounded border border-slate-800 bg-[#0F0F12] p-2.5">
          <div className="text-[10px] font-mono text-slate-500 uppercase">CVaR (Shortfall)</div>
          <div className="text-base font-bold font-mono text-rose-400 mt-0.5">
            -{risk.cvar95Percent}%
          </div>
          <div className="text-[10px] text-slate-500">Average loss beyond 95% VaR</div>
        </div>

        <div className="rounded border border-slate-800 bg-[#0F0F12] p-2.5">
          <div className="text-[10px] font-mono text-slate-500 uppercase">Beta to S&P 500</div>
          <div className="text-base font-bold font-mono text-cyan-400 mt-0.5">
            {risk.betaToSPY}x
          </div>
          <div className="text-[10px] text-slate-500">Market benchmark correlation</div>
        </div>

        <div className="rounded border border-slate-800 bg-[#0F0F12] p-2.5">
          <div className="text-[10px] font-mono text-slate-500 uppercase">Kelly Position Size</div>
          <div className="text-base font-bold font-mono text-emerald-400 mt-0.5">
            {risk.kellyRecommendedSizePercent}%
          </div>
          <div className="text-[10px] text-slate-500">Max portfolio allocation</div>
        </div>
      </div>

      {/* Decision Rationale Checklist */}
      <div className="mt-3 rounded border border-slate-800 bg-[#0F0F12] p-3">
        <div className="text-[11px] font-mono text-slate-500 uppercase mb-2 flex items-center justify-between">
          <span>Signal Synthesis Rationale</span>
          <span className="text-emerald-400 font-semibold">{risk.decisionConfidence}% Signal Strength</span>
        </div>
        <div className="space-y-1.5 text-xs font-mono">
          {risk.keyDrivers.map((driver, i) => (
            <div key={i} className="flex items-center gap-2 text-slate-300">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>{driver}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
