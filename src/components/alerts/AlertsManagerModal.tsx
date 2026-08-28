import React, { useState } from 'react';
import { PriceAlert } from '../../types/market';
import { Bell, Plus, Trash2, X, CheckCircle, AlertTriangle } from 'lucide-react';

interface AlertsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: PriceAlert[];
  onAddAlert: (newAlert: Omit<PriceAlert, 'id' | 'createdDate' | 'triggered'>) => void;
  onDeleteAlert: (id: string) => void;
  symbol: string;
  currentPrice: number;
}

export const AlertsManagerModal: React.FC<AlertsManagerModalProps> = ({
  isOpen,
  onClose,
  alerts,
  onAddAlert,
  onDeleteAlert,
  symbol,
  currentPrice,
}) => {
  const [targetPrice, setTargetPrice] = useState<number>(Number((currentPrice * 1.05).toFixed(2)));
  const [condition, setCondition] = useState<PriceAlert['condition']>('ABOVE');
  const [notes, setNotes] = useState<string>('Target profit breach');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddAlert({
      symbol,
      targetPrice,
      condition,
      currentValue: currentPrice,
      notes,
    });
    setNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-xl border border-slate-800 bg-[#121217] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
              <Bell className="h-3.5 w-3.5" />
            </div>
            <h3 className="font-semibold text-white text-sm">
              Price & Forecast Alerts ({symbol})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Create Alert Form */}
          <form onSubmit={handleSubmit} className="rounded border border-slate-800 bg-[#0F0F12] p-3 space-y-3">
            <div className="text-xs font-mono text-slate-400 uppercase font-semibold">
              Create New Trigger
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-mono text-slate-500 block mb-1">Condition</label>
                <select
                  value={condition}
                  onChange={e => setCondition(e.target.value as any)}
                  className="w-full rounded border border-slate-800 bg-[#0A0A0B] px-2 py-1.5 text-xs font-mono text-slate-200 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="ABOVE">Price Rises Above ($)</option>
                  <option value="BELOW">Price Drops Below ($)</option>
                  <option value="FORECAST_DRIFT_ABOVE">Forecast Drift &gt; +5%</option>
                  <option value="RSI_OVERBOUGHT">RSI Overbought (&gt; 70)</option>
                  <option value="RSI_OVERSOLD">RSI Oversold (&lt; 30)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-500 block mb-1">Target Price / Threshold</label>
                <input
                  type="number"
                  step="0.1"
                  value={targetPrice}
                  onChange={e => setTargetPrice(parseFloat(e.target.value) || 0)}
                  className="w-full rounded border border-slate-800 bg-[#0A0A0B] px-2 py-1.5 text-xs font-mono text-emerald-400 font-semibold focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-mono text-slate-500 block mb-1">Alert Label</label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="e.g. Take profit on resistance breakout"
                className="w-full rounded border border-slate-800 bg-[#0A0A0B] px-2.5 py-1 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none placeholder-slate-600"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 rounded bg-emerald-600 py-1.5 text-xs font-mono font-bold text-white hover:bg-emerald-500 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>SET ALERT</span>
            </button>
          </form>

          {/* Active Alerts List */}
          <div>
            <div className="text-xs font-mono text-slate-500 uppercase mb-2">
              Active Alerts ({alerts.length})
            </div>

            {alerts.length === 0 ? (
              <div className="rounded border border-dashed border-slate-800 p-4 text-center text-xs font-mono text-slate-500">
                No active alerts set for {symbol}. Create one above.
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-none">
                {alerts.map(alert => (
                  <div
                    key={alert.id}
                    className="flex items-center justify-between rounded border border-slate-800 bg-[#0F0F12] p-2.5 text-xs font-mono"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-400">{alert.symbol}</span>
                        <span className="text-slate-300">
                          {alert.condition === 'ABOVE' ? 'Price >' : alert.condition === 'BELOW' ? 'Price <' : alert.condition} ${alert.targetPrice}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{alert.notes || 'Alert'}</div>
                    </div>

                    <button
                      onClick={() => onDeleteAlert(alert.id)}
                      className="rounded p-1 text-slate-500 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
