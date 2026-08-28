import React, { useState } from 'react';
import { Asset, AssetCategory } from '../../types/market';
import { Search, TrendingUp, TrendingDown, Layers, ShieldCheck } from 'lucide-react';

interface AssetSelectorProps {
  assets: Asset[];
  selectedSymbol: string;
  onSelectAsset: (symbol: string) => void;
}

const CATEGORIES: AssetCategory[] = ['Equities', 'Crypto', 'Indices', 'Commodities'];

export const AssetSelector: React.FC<AssetSelectorProps> = ({
  assets,
  selectedSymbol,
  onSelectAsset,
}) => {
  const [activeCategory, setActiveCategory] = useState<AssetCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const currentAsset = assets.find(a => a.symbol === selectedSymbol) || assets[0];

  const filteredAssets = assets.filter(a => {
    const matchesCategory = activeCategory === 'All' || a.category === activeCategory;
    const matchesSearch =
      a.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const isUp = currentAsset.change24hPercent >= 0;

  // 52W range progress
  const range52wSpan = currentAsset.high52w - currentAsset.low52w || 1;
  const current52wProgress = Math.min(
    100,
    Math.max(0, ((currentAsset.price - currentAsset.low52w) / range52wSpan) * 100)
  );

  return (
    <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
      {/* Top Search & Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
          <button
            onClick={() => setActiveCategory('All')}
            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap border ${
              activeCategory === 'All'
                ? 'bg-slate-800/60 text-emerald-400 border-emerald-500/30 font-semibold'
                : 'bg-[#0F0F12] text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            All Markets
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap border ${
                activeCategory === cat
                  ? 'bg-slate-800/60 text-emerald-400 border-emerald-500/30 font-semibold'
                  : 'bg-[#0F0F12] text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[180px] sm:w-56">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search ticker or asset..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded border border-slate-800 bg-[#0A0A0B] py-1 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Asset Quick Switcher Grid */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-8">
        {filteredAssets.map(asset => {
          const isSelected = asset.symbol === selectedSymbol;
          const up = asset.change24hPercent >= 0;

          return (
            <button
              key={asset.symbol}
              onClick={() => onSelectAsset(asset.symbol)}
              className={`flex flex-col items-start rounded p-2 text-left transition-all border ${
                isSelected
                  ? 'border-emerald-500/60 bg-emerald-500/10 shadow-sm'
                  : 'border-slate-800 bg-[#0F0F12] hover:border-slate-700 hover:bg-slate-800/40'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-mono text-xs font-bold text-white">{asset.symbol}</span>
                <span
                  className={`text-[10px] font-mono font-medium ${
                    up ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {up ? '+' : ''}
                  {asset.change24hPercent.toFixed(1)}%
                </span>
              </div>
              <div className="mt-0.5 text-[10px] text-slate-400 truncate w-full">{asset.name}</div>
            </button>
          );
        })}
      </div>

      {/* Hero Asset Stats Row */}
      <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-[#0F0F12] p-3.5 sm:grid-cols-4 md:grid-cols-6">
        <div>
          <div className="text-[11px] font-mono text-slate-500 uppercase">Spot Price</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-white mt-0.5">
            ${currentAsset.price > 1000 ? currentAsset.price.toLocaleString('en-US', { minimumFractionDigits: 2 }) : currentAsset.price.toFixed(2)}
          </div>
          <div className={`text-xs font-mono flex items-center gap-1 ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {isUp ? '+' : ''}
            {currentAsset.change24h.toFixed(2)} ({isUp ? '+' : ''}
            {currentAsset.change24hPercent.toFixed(2)}%)
          </div>
        </div>

        <div>
          <div className="text-[11px] font-mono text-slate-500 uppercase">24H Volume</div>
          <div className="text-sm sm:text-base font-bold font-mono text-slate-200 mt-1">
            {currentAsset.volume24h}
          </div>
          <div className="text-[11px] text-slate-400">Market Cap: {currentAsset.marketCap}</div>
        </div>

        <div className="col-span-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 uppercase">
            <span>52-Week Range</span>
            <span className="text-slate-300">
              ${currentAsset.low52w} – ${currentAsset.high52w}
            </span>
          </div>
          <div className="mt-2 relative h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${current52wProgress}%` }}
            ></div>
          </div>
          <div className="mt-1 flex justify-between text-[10px] font-mono text-slate-500">
            <span>52W Low</span>
            <span>Current: {current52wProgress.toFixed(0)}% of range</span>
            <span>52W High</span>
          </div>
        </div>

        <div>
          <div className="text-[11px] font-mono text-slate-500 uppercase">Annualized Vol</div>
          <div className="text-sm sm:text-base font-bold font-mono text-amber-400 mt-1">
            {currentAsset.volatilityAnnualized}%
          </div>
          <div className="text-[11px] text-slate-400">Historical realized std dev</div>
        </div>

        <div>
          <div className="text-[11px] font-mono text-slate-500 uppercase">FinBERT Sentiment</div>
          <div className="text-sm sm:text-base font-bold font-mono text-emerald-400 mt-1 flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{currentAsset.sentimentLabel}</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Score: {(currentAsset.sentimentScore * 100).toFixed(0)}% Bullish
          </div>
        </div>
      </div>
    </div>
  );
};
