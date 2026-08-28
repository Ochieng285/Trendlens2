import React from 'react';
import { Asset } from '../types/market';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface LiveTickerStripProps {
  assets: Asset[];
  selectedSymbol: string;
  onSelectAsset: (symbol: string) => void;
  lastUpdatedSymbol: string | null;
}

export const LiveTickerStrip: React.FC<LiveTickerStripProps> = ({
  assets,
  selectedSymbol,
  onSelectAsset,
  lastUpdatedSymbol,
}) => {
  return (
    <div className="w-full border-b border-slate-800 bg-[#0A0A0B] overflow-hidden">
      <div className="flex items-center space-x-2 overflow-x-auto px-4 py-2 scrollbar-none">
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 uppercase tracking-wider shrink-0 pr-3 border-r border-slate-800">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
          <span>MARKET TICKER</span>
        </div>

        {assets.map(asset => {
          const isSelected = asset.symbol === selectedSymbol;
          const isUp = asset.change24hPercent >= 0;
          const isFlashing = asset.symbol === lastUpdatedSymbol;

          return (
            <button
              key={asset.symbol}
              onClick={() => onSelectAsset(asset.symbol)}
              className={`flex items-center gap-2 rounded px-2.5 py-1 text-xs transition-all shrink-0 font-mono border ${
                isSelected
                  ? 'bg-slate-800/60 text-white border-emerald-500/50 ring-1 ring-emerald-500/30'
                  : 'bg-[#121217] border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/40'
              } ${isFlashing ? 'ring-1 ring-emerald-400' : ''}`}
            >
              <span className="font-semibold text-white">{asset.symbol}</span>
              <span className="text-slate-300">
                ${asset.price > 1000 ? asset.price.toLocaleString('en-US', { minimumFractionDigits: 2 }) : asset.price.toFixed(2)}
              </span>
              <span
                className={`flex items-center text-[11px] font-medium ${
                  isUp ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isUp ? <TrendingUp className="mr-0.5 h-3 w-3" /> : <TrendingDown className="mr-0.5 h-3 w-3" />}
                {isUp ? '+' : ''}
                {asset.change24hPercent.toFixed(2)}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
