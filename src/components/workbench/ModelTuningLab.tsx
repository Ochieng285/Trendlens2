import React, { useState } from 'react';
import { MLModelType } from '../../types/market';
import { MODEL_CATALOG } from '../../utils/mlEngine';
import { Sliders, Play, CheckCircle2, RotateCcw, Cpu, Terminal, Sparkles, Layers } from 'lucide-react';

interface ModelTuningLabProps {
  selectedModel: MLModelType;
  onSelectModel: (model: MLModelType) => void;
  horizonDays: number;
  setHorizonDays: (days: number) => void;
  lookbackDays: number;
  setLookbackDays: (days: number) => void;
  onRetrainComplete: () => void;
}

export const ModelTuningLab: React.FC<ModelTuningLabProps> = ({
  selectedModel,
  onSelectModel,
  horizonDays,
  setHorizonDays,
  lookbackDays,
  setLookbackDays,
  onRetrainComplete,
}) => {
  const [learningRate, setLearningRate] = useState<number>(0.001);
  const [epochs, setEpochs] = useState<number>(60);
  const [confidenceLevel, setConfidenceLevel] = useState<number>(95);
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [trainProgress, setTrainProgress] = useState<number>(0);
  const [logs, setLogs] = useState<string[]>([
    'System ready. Model weights initialized from checkpoint v3.4.1',
    'CUDA GPU acceleration active (NVIDIA TensorRT)',
  ]);

  const activeModelMeta = MODEL_CATALOG[selectedModel];

  const handleRetrain = () => {
    setIsTraining(true);
    setTrainProgress(0);
    setLogs([
      `[INIT] Starting walk-forward optimization for ${activeModelMeta.name}...`,
      `[DATA] Ingesting ${lookbackDays} lookback bars with 32 technical features...`,
    ]);

    const interval = setInterval(() => {
      setTrainProgress(prev => {
        const next = prev + 20;
        if (next === 40) {
          setLogs(l => [
            ...l,
            `[EPOCH 20/${epochs}] Train Loss: 0.0062 | Val Loss: 0.0074 | LR: ${learningRate}`,
          ]);
        } else if (next === 60) {
          setLogs(l => [
            ...l,
            `[EPOCH 40/${epochs}] Train Loss: 0.0039 | Val Loss: 0.0045 | Converged on min error`,
          ]);
        } else if (next === 80) {
          setLogs(l => [
            ...l,
            `[EVAL] Directional hit rate: ${(activeModelMeta.directionalAccuracy + 0.6).toFixed(1)}% | RMSE: ${(activeModelMeta.rmse - 0.04).toFixed(2)}`,
          ]);
        } else if (next >= 100) {
          clearInterval(interval);
          setLogs(l => [
            ...l,
            `[SYNC] Successfully exported optimized weights to RESTful inference worker!`,
          ]);
          setIsTraining(false);
          onRetrainComplete();
          return 100;
        }
        return next;
      });
    }, 450);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
              <Sliders className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Machine Learning Model Tuning & Parameter Lab
              </h2>
              <p className="text-xs text-slate-400">
                Tune hyperparameters, sequence memory, and forecast horizons with live re-training simulation
              </p>
            </div>
          </div>

          {/* Retrain Action Button */}
          <button
            disabled={isTraining}
            onClick={handleRetrain}
            className={`flex items-center gap-2 rounded px-4 py-2 text-xs font-mono font-bold shadow-md transition-all ${
              isTraining
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-emerald-600 text-white hover:bg-emerald-500 active:scale-95'
            }`}
          >
            {isTraining ? (
              <>
                <RotateCcw className="h-3.5 w-3.5 animate-spin text-emerald-400" />
                <span>TRAINING ({trainProgress}%)</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>RE-TRAIN & DEPLOY WEIGHTS</span>
              </>
            )}
          </button>
        </div>

        {/* Progress Bar when training */}
        {isTraining && (
          <div className="mt-3">
            <div className="flex justify-between text-[11px] font-mono text-emerald-400 mb-1">
              <span>Optimizing gradient descent...</span>
              <span>{trainProgress}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${trainProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Hyperparameter Controls Grid */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Target Architecture */}
          <div className="rounded border border-slate-800 bg-[#0F0F12] p-3">
            <label className="text-[11px] font-mono text-slate-500 uppercase block mb-1.5">
              1. Base Architecture
            </label>
            <select
              value={selectedModel}
              onChange={e => onSelectModel(e.target.value as MLModelType)}
              className="w-full rounded border border-slate-800 bg-[#0A0A0B] px-2.5 py-1.5 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="ensemble">Stacking Ensemble (Loss Weighted)</option>
              <option value="lstm">LSTM Neural Network (Attention Head)</option>
              <option value="prophet">Facebook Prophet (Bayesian Additive)</option>
              <option value="xgboost">XGBoost Regressor (Histogram GPU)</option>
              <option value="arima">ARIMA(2,1,2) + GARCH(1,1)</option>
            </select>
            <div className="text-[10px] text-slate-500 mt-1.5 truncate">
              {activeModelMeta.algorithm}
            </div>
          </div>

          {/* 2. Forecast Horizon */}
          <div className="rounded border border-slate-800 bg-[#0F0F12] p-3">
            <div className="flex justify-between text-[11px] font-mono text-slate-500 uppercase mb-1.5">
              <span>2. Forecast Horizon</span>
              <span className="text-emerald-400 font-bold">{horizonDays} Days</span>
            </div>
            <input
              type="range"
              min="7"
              max="90"
              step="7"
              value={horizonDays}
              onChange={e => setHorizonDays(Number(e.target.value))}
              className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
              <span>7D (Short)</span>
              <span>30D (Standard)</span>
              <span>90D (Quarterly)</span>
            </div>
          </div>

          {/* 3. Lookback Sequence Window */}
          <div className="rounded border border-slate-800 bg-[#0F0F12] p-3">
            <div className="flex justify-between text-[11px] font-mono text-slate-500 uppercase mb-1.5">
              <span>3. Lookback Memory</span>
              <span className="text-cyan-400 font-bold">{lookbackDays} Bars</span>
            </div>
            <input
              type="range"
              min="30"
              max="240"
              step="15"
              value={lookbackDays}
              onChange={e => setLookbackDays(Number(e.target.value))}
              className="w-full accent-cyan-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
              <span>30 (1 Mo)</span>
              <span>90 (Quarter)</span>
              <span>240 (1 Yr)</span>
            </div>
          </div>

          {/* 4. Confidence Level */}
          <div className="rounded border border-slate-800 bg-[#0F0F12] p-3">
            <div className="flex justify-between text-[11px] font-mono text-slate-500 uppercase mb-1.5">
              <span>4. Confidence Envelope</span>
              <span className="text-indigo-400 font-bold">{confidenceLevel}%</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setConfidenceLevel(80)}
                className={`rounded py-1 text-xs font-mono transition-colors ${
                  confidenceLevel === 80
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-[#0A0A0B] text-slate-400 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                80% (1.28σ)
              </button>
              <button
                type="button"
                onClick={() => setConfidenceLevel(95)}
                className={`rounded py-1 text-xs font-mono transition-colors ${
                  confidenceLevel === 95
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-[#0A0A0B] text-slate-400 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                95% (1.96σ)
              </button>
            </div>
            <div className="text-[10px] text-slate-500 mt-1">
              Standard normal z-score distribution
            </div>
          </div>
        </div>
      </div>

      {/* Model Spec & Training Terminal */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left: Model Architecture Parameters */}
        <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2 border-b border-slate-800 pb-2.5">
            <Cpu className="h-4 w-4 text-emerald-400" />
            <span>Active Model Specification ({activeModelMeta.name})</span>
          </h3>

          <div className="mt-3 space-y-2 text-xs font-mono">
            <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
              <span className="text-slate-400">Algorithm Class:</span>
              <span className="text-slate-200">{activeModelMeta.algorithm}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
              <span className="text-slate-400">Mean Absolute Error (MAE):</span>
              <span className="text-emerald-400 font-bold">{activeModelMeta.mae}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
              <span className="text-slate-400">Root Mean Squared Error (RMSE):</span>
              <span className="text-emerald-400 font-bold">{activeModelMeta.rmse}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
              <span className="text-slate-400">Directional Accuracy (Hit Rate):</span>
              <span className="text-cyan-400 font-bold">{activeModelMeta.directionalAccuracy}%</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
              <span className="text-slate-400">Inference Latency:</span>
              <span className="text-slate-300">{activeModelMeta.latencyMs} ms / batch</span>
            </div>
          </div>

          <div className="mt-4">
            <div className="text-[11px] font-mono text-slate-500 uppercase mb-1.5">Hyperparameters</div>
            <div className="rounded bg-[#0A0A0B] p-2.5 font-mono text-[11px] text-emerald-400 border border-slate-800">
              <pre className="whitespace-pre-wrap">
                {JSON.stringify(activeModelMeta.parameters, null, 2)}
              </pre>
            </div>
          </div>
        </div>

        {/* Right: Live Training Console / Logs */}
        <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-cyan-400" />
                <span>Model Optimization Terminal</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">GPU WORKER: READY</span>
            </h3>

            <div className="mt-3 h-52 overflow-y-auto rounded bg-[#0A0A0B] p-3 font-mono text-xs text-slate-300 border border-slate-800 space-y-1.5 scrollbar-none">
              {logs.map((log, idx) => (
                <div key={idx} className="leading-relaxed">
                  <span className="text-emerald-400">&gt; </span>
                  {log}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Framework: PyTorch 2.3 + TorchScript JIT</span>
            <span>Precision: FP16 Tensor Cores</span>
          </div>
        </div>
      </div>
    </div>
  );
};
