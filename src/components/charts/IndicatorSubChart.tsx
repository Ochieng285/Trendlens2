import React, { useState, useMemo } from 'react';
import { CandlePoint } from '../../types/market';

interface IndicatorSubChartProps {
  candles: CandlePoint[];
}

export type SubIndicatorType = 'RSI' | 'MACD';

export const IndicatorSubChart: React.FC<IndicatorSubChartProps> = ({ candles }) => {
  const [activeIndicator, setActiveIndicator] = useState<SubIndicatorType>('RSI');

  const slice = useMemo(() => candles.slice(-90), [candles]);
  const width = 800;
  const height = 120;

  const lastCandle = slice[slice.length - 1];
  const currentRSI = lastCandle?.rsi ?? 50;
  const currentMACD = lastCandle?.macd ?? 0;
  const currentSignal = lastCandle?.macdSignal ?? 0;
  const currentHist = lastCandle?.macdHist ?? 0;

  // Compute Scales
  const rsiSvgPath = useMemo(() => {
    if (activeIndicator !== 'RSI') return '';
    let path = '';
    const n = slice.length;
    slice.forEach((c, idx) => {
      if (c.rsi !== undefined) {
        const x = 15 + (idx / (n - 1 || 1)) * (width - 60);
        // RSI is 0 to 100
        const y = height - 15 - (c.rsi / 100) * (height - 30);
        path += path ? ` L ${x} ${y}` : `M ${x} ${y}`;
      }
    });
    return path;
  }, [slice, activeIndicator]);

  // MACD Calculations
  const { macdPath, signalPath, histBars } = useMemo(() => {
    if (activeIndicator !== 'MACD') return { macdPath: '', signalPath: '', histBars: [] };

    let min = -2;
    let max = 2;
    slice.forEach(c => {
      if (c.macd !== undefined) {
        if (c.macd < min) min = c.macd;
        if (c.macd > max) max = c.macd;
      }
      if (c.macdSignal !== undefined) {
        if (c.macdSignal < min) min = c.macdSignal;
        if (c.macdSignal > max) max = c.macdSignal;
      }
    });

    const range = max - min || 1;
    const getY = (val: number) => height - 15 - ((val - min) / range) * (height - 30);
    const zeroY = getY(0);

    let mPath = '';
    let sPath = '';
    const bars: { x: number; y: number; h: number; isUp: boolean }[] = [];

    const n = slice.length;
    slice.forEach((c, idx) => {
      const x = 15 + (idx / (n - 1 || 1)) * (width - 60);
      if (c.macd !== undefined) {
        const y = getY(c.macd);
        mPath += mPath ? ` L ${x} ${y}` : `M ${x} ${y}`;
      }
      if (c.macdSignal !== undefined) {
        const y = getY(c.macdSignal);
        sPath += sPath ? ` L ${x} ${y}` : `M ${x} ${y}`;
      }
      if (c.macdHist !== undefined) {
        const y = getY(c.macdHist);
        const barH = Math.abs(y - zeroY);
        const topY = Math.min(y, zeroY);
        bars.push({
          x: x - 2,
          y: topY,
          h: Math.max(1, barH),
          isUp: c.macdHist >= 0,
        });
      }
    });

    return { macdPath: mPath, signalPath: sPath, histBars: bars, zeroY };
  }, [slice, activeIndicator]);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
      <div className="mb-2 flex items-center justify-between">
        {/* Toggle Indicator Buttons */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded bg-[#0F0F12] p-0.5 border border-slate-800">
            <button
              onClick={() => setActiveIndicator('RSI')}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-colors ${
                activeIndicator === 'RSI'
                  ? 'bg-slate-800/60 text-indigo-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              RSI (14)
            </button>
            <button
              onClick={() => setActiveIndicator('MACD')}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-colors ${
                activeIndicator === 'MACD'
                  ? 'bg-slate-800/60 text-cyan-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              MACD (12, 26, 9)
            </button>
          </div>
        </div>

        {/* Live Indicator Value Summary */}
        <div className="flex items-center gap-3 text-xs font-mono">
          {activeIndicator === 'RSI' ? (
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Current RSI:</span>
              <span
                className={`font-bold ${
                  currentRSI > 70
                    ? 'text-rose-400'
                    : currentRSI < 30
                    ? 'text-emerald-400'
                    : 'text-indigo-400'
                }`}
              >
                {currentRSI.toFixed(1)}
              </span>
              <span className="text-[11px] text-slate-500">
                ({currentRSI > 70 ? 'Overbought' : currentRSI < 30 ? 'Oversold' : 'Neutral Momentum'})
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <span>
                MACD: <strong className="text-cyan-400">{currentMACD.toFixed(2)}</strong>
              </span>
              <span>
                Signal: <strong className="text-amber-400">{currentSignal.toFixed(2)}</strong>
              </span>
              <span>
                Hist:{' '}
                <strong className={currentHist >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {currentHist >= 0 ? '+' : ''}
                  {currentHist.toFixed(2)}
                </strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* SVG Canvas for Indicator */}
      <div className="relative w-full rounded-lg bg-[#0A0A0B] border border-slate-800 overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block">
          {activeIndicator === 'RSI' ? (
            <>
              {/* Overbought (70) and Oversold (30) bands */}
              <rect
                x={15}
                y={height - 15 - (70 / 100) * (height - 30)}
                width={width - 60}
                height={(40 / 100) * (height - 30)}
                fill="#6366f1"
                opacity={0.06}
              />
              {/* 70 line */}
              <line
                x1={15}
                y1={height - 15 - (70 / 100) * (height - 30)}
                x2={width - 45}
                y2={height - 15 - (70 / 100) * (height - 30)}
                stroke="#f43f5e"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity={0.6}
              />
              <text
                x={width - 10}
                y={height - 15 - (70 / 100) * (height - 30) + 3}
                fill="#f43f5e"
                fontSize="8.5"
                fontFamily="monospace"
                textAnchor="end"
              >
                70
              </text>

              {/* 50 Center line */}
              <line
                x1={15}
                y1={height - 15 - (50 / 100) * (height - 30)}
                x2={width - 45}
                y2={height - 15 - (50 / 100) * (height - 30)}
                stroke="#475569"
                strokeWidth="0.8"
                strokeDasharray="2 2"
              />
              <text
                x={width - 10}
                y={height - 15 - (50 / 100) * (height - 30) + 3}
                fill="#64748b"
                fontSize="8.5"
                fontFamily="monospace"
                textAnchor="end"
              >
                50
              </text>

              {/* 30 line */}
              <line
                x1={15}
                y1={height - 15 - (30 / 100) * (height - 30)}
                x2={width - 45}
                y2={height - 15 - (30 / 100) * (height - 30)}
                stroke="#10b981"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity={0.6}
              />
              <text
                x={width - 10}
                y={height - 15 - (30 / 100) * (height - 30) + 3}
                fill="#10b981"
                fontSize="8.5"
                fontFamily="monospace"
                textAnchor="end"
              >
                30
              </text>

              {/* RSI Curve */}
              <path d={rsiSvgPath} stroke="#818cf8" strokeWidth="1.8" fill="none" />
            </>
          ) : (
            <>
              {/* MACD Histogram Bars */}
              {histBars.map((b, i) => (
                <rect
                  key={i}
                  x={b.x}
                  y={b.y}
                  width={3.5}
                  height={b.h}
                  fill={b.isUp ? '#10b981' : '#f43f5e'}
                  opacity={0.75}
                />
              ))}

              {/* MACD & Signal Lines */}
              <path d={macdPath} stroke="#22d3ee" strokeWidth="1.6" fill="none" />
              <path d={signalPath} stroke="#f59e0b" strokeWidth="1.4" fill="none" strokeDasharray="3 2" />
            </>
          )}
        </svg>
      </div>
    </div>
  );
};
