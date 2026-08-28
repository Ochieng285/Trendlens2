import React from 'react';
import {
  TrendingUp,
  Activity,
  Sliders,
  LineChart,
  Code2,
  Bell,
  Download,
  Radio,
  Sparkles,
} from 'lucide-react';

export type ActiveTab = 'terminal' | 'workbench' | 'decomposition' | 'backtest' | 'api_hub';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isLiveStreaming: boolean;
  setIsLiveStreaming: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenAlerts: () => void;
  onOpenExport: () => void;
  alertCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isLiveStreaming,
  setIsLiveStreaming,
  onOpenAlerts,
  onOpenExport,
  alertCount,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-[#0F0F12]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Zone 1: Brand Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-white tracking-tight text-base sm:text-lg">
              Trend<span className="text-emerald-400">Lens</span>
            </span>
            <span className="hidden sm:inline-flex items-center rounded bg-slate-800/60 px-2 py-0.5 text-xs font-mono text-emerald-400/90 border border-slate-700/60">
              ML v3.4
            </span>
          </div>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="flex items-center space-x-1 sm:space-x-1.5 overflow-x-auto py-1 scrollbar-none">
          <button
            onClick={() => setActiveTab('terminal')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors border ${
              activeTab === 'terminal'
                ? 'bg-slate-800/40 text-emerald-400 border-emerald-500/20 font-semibold'
                : 'text-slate-500 border-transparent hover:bg-slate-800/20 hover:text-slate-300'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Terminal</span>
          </button>

          <button
            onClick={() => setActiveTab('workbench')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors border ${
              activeTab === 'workbench'
                ? 'bg-slate-800/40 text-emerald-400 border-emerald-500/20 font-semibold'
                : 'text-slate-500 border-transparent hover:bg-slate-800/20 hover:text-slate-300'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>ML Workbench</span>
          </button>

          <button
            onClick={() => setActiveTab('decomposition')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors border ${
              activeTab === 'decomposition'
                ? 'bg-slate-800/40 text-emerald-400 border-emerald-500/20 font-semibold'
                : 'text-slate-500 border-transparent hover:bg-slate-800/20 hover:text-slate-300'
            }`}
          >
            <LineChart className="h-3.5 w-3.5" />
            <span>Decomposition</span>
          </button>

          <button
            onClick={() => setActiveTab('backtest')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors border ${
              activeTab === 'backtest'
                ? 'bg-slate-800/40 text-emerald-400 border-emerald-500/20 font-semibold'
                : 'text-slate-500 border-transparent hover:bg-slate-800/20 hover:text-slate-300'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Backtest Lab</span>
          </button>

          <button
            onClick={() => setActiveTab('api_hub')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors border ${
              activeTab === 'api_hub'
                ? 'bg-slate-800/40 text-emerald-400 border-emerald-500/20 font-semibold'
                : 'text-slate-500 border-transparent hover:bg-slate-800/20 hover:text-slate-300'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Flask REST API</span>
          </button>
        </nav>

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-2">
          {/* Live Feed Toggle */}
          <button
            onClick={() => setIsLiveStreaming(prev => !prev)}
            title="Toggle simulated live websocket feed"
            className={`hidden sm:flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-mono border transition-colors ${
              isLiveStreaming
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-slate-800 bg-[#121217] text-slate-500'
            }`}
          >
            <span className="relative flex h-2 w-2">
              {isLiveStreaming && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  isLiveStreaming ? 'bg-emerald-400' : 'bg-slate-600'
                }`}
              ></span>
            </span>
            <span className="hidden md:inline">{isLiveStreaming ? 'LIVE TICK' : 'PAUSED'}</span>
          </button>

          {/* Alerts Button */}
          <button
            onClick={onOpenAlerts}
            className="relative rounded border border-slate-800 bg-[#121217] p-2 text-slate-400 hover:border-slate-700 hover:text-slate-200 transition-colors"
            title="Price & Forecast Alerts"
          >
            <Bell className="h-4 w-4" />
            {alertCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-slate-950">
                {alertCount}
              </span>
            )}
          </button>

          {/* Export Button */}
          <button
            onClick={onOpenExport}
            className="flex items-center gap-1.5 rounded bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-emerald-900/20 hover:bg-emerald-500 transition-all whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export Report</span>
          </button>
        </div>
      </div>
    </header>
  );
};
