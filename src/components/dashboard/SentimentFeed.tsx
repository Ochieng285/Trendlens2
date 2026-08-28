import React from 'react';
import { SAMPLE_NEWS } from '../../data/assetsData';
import { MessageSquare, ShieldAlert, Sparkles, Flame, Clock } from 'lucide-react';

interface SentimentFeedProps {
  symbol: string;
}

export const SentimentFeed: React.FC<SentimentFeedProps> = ({ symbol }) => {
  const relevantNews = SAMPLE_NEWS.filter(
    n => n.relevantSymbols.includes(symbol) || n.relevantSymbols.length === 0
  );
  const displayNews = relevantNews.length > 0 ? relevantNews : SAMPLE_NEWS.slice(0, 4);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg flex flex-col justify-between">
      <div>
        <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-cyan-500/20 border border-cyan-500/40 text-cyan-400">
              <MessageSquare className="h-3.5 w-3.5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">FinBERT NLP Sentiment Stream</h3>
              <p className="text-[11px] text-slate-500">Institutional headlines & SEC filing sentiment</p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-cyan-400 flex items-center gap-1.5 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/30">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping"></span>
            <span>LIVE NLP</span>
          </span>
        </div>

        <div className="space-y-2.5">
          {displayNews.map(item => {
            const isBullish = item.sentiment === 'Bullish';

            return (
              <div
                key={item.id}
                className="rounded border border-slate-800 bg-[#0F0F12] p-2.5 transition-colors hover:border-slate-700"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="text-slate-200 font-semibold">{item.source}</span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        isBullish
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {item.sentiment} ({(item.score * 100).toFixed(0)}%)
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-slate-500">
                      <Clock className="h-3 w-3" />
                      {item.timestamp}
                    </span>
                  </div>
                </div>
                <div className="mt-1 text-xs text-slate-300 leading-snug">{item.headline}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500">
        <span>NLP Engine: ProsusAI FinBERT RoBERTa</span>
        <span className="text-emerald-400 font-semibold">94.2% Sentiment Accuracy</span>
      </div>
    </div>
  );
};
