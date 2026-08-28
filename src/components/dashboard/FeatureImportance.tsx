import React from 'react';
import { FEATURE_IMPORTANCE_LIST } from '../../utils/mlEngine';
import { BarChart3, Plus, Minus, Filter } from 'lucide-react';

export const FeatureImportance: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
      <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-indigo-500/20 border border-indigo-500/40 text-indigo-400">
            <BarChart3 className="h-3.5 w-3.5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">XGBoost & SHAP Feature Importance</h3>
            <p className="text-[11px] text-slate-500">Top quantitative weights driving the prediction</p>
          </div>
        </div>
        <span className="text-[11px] font-mono text-slate-500">32 Engineered Factors</span>
      </div>

      <div className="space-y-2.5">
        {FEATURE_IMPORTANCE_LIST.slice(0, 7).map((item, idx) => {
          const isPos = item.correlation === 'Positive';

          return (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-1.5 truncate max-w-[70%]">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] ${
                      isPos ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {isPos ? '+' : '-'}
                  </span>
                  <span className="text-slate-300 truncate">{item.feature}</span>
                  <span className="hidden sm:inline rounded bg-slate-800/80 px-1 py-0.2 text-[9px] text-slate-400">
                    {item.category}
                  </span>
                </div>
                <span className="text-slate-400 font-semibold">{item.importance}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    isPos ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${item.importance}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
