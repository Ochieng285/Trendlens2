import React from 'react';
import { MLModelType } from '../../types/market';
import { MODEL_CATALOG } from '../../utils/mlEngine';
import { Layers, Zap, CheckCircle, ShieldAlert, Cpu } from 'lucide-react';

interface ModelComparisonPanelProps {
  selectedModel: MLModelType;
  onSelectModel: (model: MLModelType) => void;
}

export const ModelComparisonPanel: React.FC<ModelComparisonPanelProps> = ({
  selectedModel,
  onSelectModel,
}) => {
  const models = Object.values(MODEL_CATALOG);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
      <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
            <Cpu className="h-3.5 w-3.5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Machine Learning Model Ensemble</h3>
            <p className="text-[11px] text-slate-500">
              Select or inspect architectures powering real-time inference
            </p>
          </div>
        </div>
        <span className="text-xs font-mono text-slate-500">Loss Metric: Huber δ=1.35</span>
      </div>

      {/* Model Cards Grid */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {models.map(model => {
          const isSelected = model.id === selectedModel;

          return (
            <div
              key={model.id}
              onClick={() => onSelectModel(model.id)}
              className={`flex flex-col justify-between rounded-lg p-3 cursor-pointer transition-all border ${
                isSelected
                  ? 'border-emerald-500/60 bg-emerald-500/10 ring-1 ring-emerald-500/30 shadow-md'
                  : 'border-slate-800 bg-[#0F0F12] hover:border-slate-700 hover:bg-slate-800/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-white">{model.name}</span>
                  {isSelected && (
                    <span className="flex h-2 w-2 rounded-full bg-emerald-400"></span>
                  )}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{model.description}</div>
              </div>

              <div className="mt-3 space-y-1.5 border-t border-slate-800 pt-2 text-[11px] font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Hit Rate:</span>
                  <span className="font-semibold text-emerald-400">{model.directionalAccuracy}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">RMSE / MAE:</span>
                  <span className="text-slate-300">{model.rmse} / {model.mae}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">R² Score:</span>
                  <span className="text-indigo-400 font-semibold">{model.r2Score}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Latency:</span>
                  <span className="text-slate-400">{model.latencyMs}ms</span>
                </div>
              </div>

              <div className="mt-2.5">
                <button
                  type="button"
                  className={`w-full rounded py-1 text-[11px] font-mono font-medium transition-colors ${
                    isSelected
                      ? 'bg-emerald-600 text-white font-semibold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {isSelected ? 'Active Model' : 'Switch Model'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
