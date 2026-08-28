import React, { useState, useRef, useMemo } from 'react';
import { CandlePoint, ForecastPoint, MLModelType } from '../../types/market';
import {
  Layers,
  Sparkles,
  Maximize2,
  Minimize2,
  Calendar,
  Eye,
  EyeOff,
  Activity,
} from 'lucide-react';

interface MainMarketChartProps {
  candles: CandlePoint[];
  forecast: ForecastPoint[];
  selectedModel: MLModelType;
  symbol: string;
  horizonDays: number;
}

export type TimeRange = '1M' | '3M' | '6M' | 'ALL';
export type ChartType = 'candlestick' | 'line';

export const MainMarketChart: React.FC<MainMarketChartProps> = ({
  candles,
  forecast,
  selectedModel,
  symbol,
  horizonDays,
}) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('3M');
  const [chartType, setChartType] = useState<ChartType>('candlestick');
  const [showSMA20, setShowSMA20] = useState(true);
  const [showEMA50, setShowEMA50] = useState(true);
  const [showEMA200, setShowEMA200] = useState(false);
  const [showBollinger, setShowBollinger] = useState(true);
  const [showForecastCone, setShowForecastCone] = useState(true);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Filter historical data by time range
  const filteredCandles = useMemo(() => {
    if (timeRange === '1M') return candles.slice(-30);
    if (timeRange === '3M') return candles.slice(-90);
    if (timeRange === '6M') return candles.slice(-180);
    return candles;
  }, [candles, timeRange]);

  // Combined data stream: Historical + Forecast
  const totalPoints = useMemo(() => {
    const historicalLength = filteredCandles.length;
    const forecastLength = showForecastCone ? forecast.length : 0;
    return historicalLength + forecastLength;
  }, [filteredCandles, forecast, showForecastCone]);

  // Determine Min & Max Price Bounds
  const { minPrice, maxPrice, maxVolume } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    let maxVol = 0;

    for (const c of filteredCandles) {
      if (c.low < min) min = c.low;
      if (c.high > max) max = c.high;
      if (c.volume > maxVol) maxVol = c.volume;
      if (showBollinger && c.bbLower && c.bbLower < min) min = c.bbLower;
      if (showBollinger && c.bbUpper && c.bbUpper > max) max = c.bbUpper;
    }

    if (showForecastCone && forecast.length > 0) {
      for (const f of forecast) {
        if (f.lower95 < min) min = f.lower95;
        if (f.upper95 > max) max = f.upper95;
      }
    }

    // Add 4% margin
    const margin = (max - min) * 0.05 || 10;
    return {
      minPrice: Math.max(0, min - margin),
      maxPrice: max + margin,
      maxVolume: maxVol || 1,
    };
  }, [filteredCandles, forecast, showForecastCone, showBollinger]);

  // Dimensions
  const chartHeight = 360;
  const volumeHeight = 70;
  const totalSvgHeight = chartHeight + volumeHeight + 20;
  const width = 800; // responsive SVG viewBox

  const getY = (price: number) => {
    return chartHeight - ((price - minPrice) / (maxPrice - minPrice)) * (chartHeight - 30) - 15;
  };

  const getX = (index: number) => {
    const paddingLeft = 15;
    const paddingRight = 45;
    const availableWidth = width - paddingLeft - paddingRight;
    return paddingLeft + (index / (totalPoints - 1 || 1)) * availableWidth;
  };

  const getVolY = (volume: number) => {
    return totalSvgHeight - 15 - (volume / maxVolume) * (volumeHeight - 10);
  };

  // Forecast SVG Paths
  const forecastPaths = useMemo(() => {
    if (!showForecastCone || forecast.length === 0 || filteredCandles.length === 0) return null;

    const histLen = filteredCandles.length;
    const lastHistX = getX(histLen - 1);
    const lastHistY = getY(filteredCandles[histLen - 1].close);

    // 95% Confidence Cone Polygon
    let upper95Str = `M ${lastHistX} ${lastHistY}`;
    let lower95Str = '';

    forecast.forEach((f, idx) => {
      const x = getX(histLen + idx);
      const yUp = getY(f.upper95);
      upper95Str += ` L ${x} ${yUp}`;
    });

    for (let idx = forecast.length - 1; idx >= 0; idx--) {
      const x = getX(histLen + idx);
      const yLow = getY(forecast[idx].lower95);
      lower95Str += ` L ${x} ${yLow}`;
    }

    const confidence95Path = `${upper95Str} ${lower95Str} Z`;

    // 80% Confidence Cone Polygon
    let upper80Str = `M ${lastHistX} ${lastHistY}`;
    let lower80Str = '';

    forecast.forEach((f, idx) => {
      const x = getX(histLen + idx);
      const yUp = getY(f.upper80);
      upper80Str += ` L ${x} ${yUp}`;
    });

    for (let idx = forecast.length - 1; idx >= 0; idx--) {
      const x = getX(histLen + idx);
      const yLow = getY(forecast[idx].lower80);
      lower80Str += ` L ${x} ${yLow}`;
    }

    const confidence80Path = `${upper80Str} ${lower80Str} Z`;

    // Center Projected Line
    let centerLineStr = `M ${lastHistX} ${lastHistY}`;
    forecast.forEach((f, idx) => {
      const x = getX(histLen + idx);
      const y = getY(f.predictedClose);
      centerLineStr += ` L ${x} ${y}`;
    });

    return {
      confidence95Path,
      confidence80Path,
      centerLineStr,
      lastHistX,
      finalForecastX: getX(histLen + forecast.length - 1),
      finalForecastY: getY(forecast[forecast.length - 1].predictedClose),
      finalUpper95Y: getY(forecast[forecast.length - 1].upper95),
      finalLower95Y: getY(forecast[forecast.length - 1].lower95),
    };
  }, [showForecastCone, forecast, filteredCandles, minPrice, maxPrice, totalPoints]);

  // Indicator paths
  const sma20Path = useMemo(() => {
    if (!showSMA20) return '';
    let path = '';
    filteredCandles.forEach((c, idx) => {
      if (c.sma20 !== undefined) {
        const x = getX(idx);
        const y = getY(c.sma20);
        path += path ? ` L ${x} ${y}` : `M ${x} ${y}`;
      }
    });
    return path;
  }, [filteredCandles, showSMA20, minPrice, maxPrice, totalPoints]);

  const ema50Path = useMemo(() => {
    if (!showEMA50) return '';
    let path = '';
    filteredCandles.forEach((c, idx) => {
      if (c.ema50 !== undefined) {
        const x = getX(idx);
        const y = getY(c.ema50);
        path += path ? ` L ${x} ${y}` : `M ${x} ${y}`;
      }
    });
    return path;
  }, [filteredCandles, showEMA50, minPrice, maxPrice, totalPoints]);

  const ema200Path = useMemo(() => {
    if (!showEMA200) return '';
    let path = '';
    filteredCandles.forEach((c, idx) => {
      if (c.ema200 !== undefined) {
        const x = getX(idx);
        const y = getY(c.ema200);
        path += path ? ` L ${x} ${y}` : `M ${x} ${y}`;
      }
    });
    return path;
  }, [filteredCandles, showEMA200, minPrice, maxPrice, totalPoints]);

  const bollingerPaths = useMemo(() => {
    if (!showBollinger) return null;
    let upper = '';
    let lower = '';
    let middle = '';

    filteredCandles.forEach((c, idx) => {
      if (c.bbUpper !== undefined && c.bbLower !== undefined && c.bbMiddle !== undefined) {
        const x = getX(idx);
        const yUp = getY(c.bbUpper);
        const yLow = getY(c.bbLower);
        const yMid = getY(c.bbMiddle);

        upper += upper ? ` L ${x} ${yUp}` : `M ${x} ${yUp}`;
        lower += lower ? ` L ${x} ${yLow}` : `M ${x} ${yLow}`;
        middle += middle ? ` L ${x} ${yMid}` : `M ${x} ${yMid}`;
      }
    });

    return { upper, lower, middle };
  }, [filteredCandles, showBollinger, minPrice, maxPrice, totalPoints]);

  // Handle crosshair hover
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const svgRelativeX = (clientX / rect.width) * width;

    // Find nearest point
    let closestIdx = 0;
    let minDiff = Infinity;
    for (let i = 0; i < totalPoints; i++) {
      const ptX = getX(i);
      const diff = Math.abs(ptX - svgRelativeX);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    }
    setHoverIndex(closestIdx);
  };

  const handleMouseLeave = () => {
    setHoverIndex(null);
  };

  // Hovered item details
  const activeHoverItem = useMemo(() => {
    if (hoverIndex === null) return null;
    const histLen = filteredCandles.length;
    if (hoverIndex < histLen) {
      const candle = filteredCandles[hoverIndex];
      return {
        isForecast: false,
        date: candle.timestamp,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
        volume: candle.volume,
        rsi: candle.rsi,
        sma20: candle.sma20,
        ema50: candle.ema50,
      };
    } else {
      const fIdx = hoverIndex - histLen;
      const fPoint = forecast[fIdx];
      if (!fPoint) return null;
      return {
        isForecast: true,
        date: fPoint.timestamp,
        predictedClose: fPoint.predictedClose,
        upper95: fPoint.upper95,
        lower95: fPoint.lower95,
        driftPercent: fPoint.driftPercent,
        modelName: selectedModel.toUpperCase(),
      };
    }
  }, [hoverIndex, filteredCandles, forecast, selectedModel]);

  // Grid price ticks (5 horizontal levels)
  const priceGridTicks = useMemo(() => {
    const ticks = [];
    const steps = 5;
    for (let i = 0; i <= steps; i++) {
      const price = minPrice + (i / steps) * (maxPrice - minPrice);
      const y = getY(price);
      ticks.push({ price: Number(price.toFixed(2)), y });
    }
    return ticks;
  }, [minPrice, maxPrice]);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#121217] p-5 shadow-lg">
      {/* Top Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        {/* Left: Chart Type & Overlays */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Candlestick / Line switch */}
          <div className="flex items-center rounded bg-[#0F0F12] p-0.5 border border-slate-800">
            <button
              onClick={() => setChartType('candlestick')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                chartType === 'candlestick'
                  ? 'bg-slate-800/60 text-emerald-400 border border-emerald-500/20 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Candles
            </button>
            <button
              onClick={() => setChartType('line')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                chartType === 'line'
                  ? 'bg-slate-800/60 text-emerald-400 border border-emerald-500/20 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Line
            </button>
          </div>

          <div className="h-4 w-px bg-slate-800"></div>

          {/* Indicators toggles */}
          <button
            onClick={() => setShowSMA20(prev => !prev)}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-mono border transition-colors ${
              showSMA20
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-[#0F0F12] border-slate-800 text-slate-500'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400"></span>
            <span>SMA 20</span>
          </button>

          <button
            onClick={() => setShowEMA50(prev => !prev)}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-mono border transition-colors ${
              showEMA50
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                : 'bg-[#0F0F12] border-slate-800 text-slate-500'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
            <span>EMA 50</span>
          </button>

          <button
            onClick={() => setShowBollinger(prev => !prev)}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-mono border transition-colors ${
              showBollinger
                ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                : 'bg-[#0F0F12] border-slate-800 text-slate-500'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400"></span>
            <span>Bollinger (20,2)</span>
          </button>

          <button
            onClick={() => setShowForecastCone(prev => !prev)}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold border transition-colors ${
              showForecastCone
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 shadow-sm'
                : 'bg-[#0F0F12] border-slate-800 text-slate-500'
            }`}
          >
            <Sparkles className="h-3 w-3 text-emerald-400" />
            <span>ML Cone (+{horizonDays}d)</span>
          </button>
        </div>

        {/* Right: Time Range Selector */}
        <div className="flex items-center rounded bg-[#0F0F12] p-0.5 border border-slate-800">
          {(['1M', '3M', '6M', 'ALL'] as TimeRange[]).map(tr => (
            <button
              key={tr}
              onClick={() => setTimeRange(tr)}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded transition-colors ${
                timeRange === tr
                  ? 'bg-slate-800/60 text-emerald-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tr}
            </button>
          ))}
        </div>
      </div>

      {/* Real-time Hover Readout Ribbon */}
      <div className="mb-2 flex min-h-6 flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-300">
        {activeHoverItem ? (
          activeHoverItem.isForecast ? (
            <div className="flex flex-wrap items-center gap-3 text-emerald-300 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/30">
              <span className="font-semibold text-emerald-400">
                [FORECAST {activeHoverItem.date}]
              </span>
              <span>
                Model Target:{' '}
                <strong className="text-white">${activeHoverItem.predictedClose}</strong>
              </span>
              <span>
                95% Envelope: ${activeHoverItem.lower95} – ${activeHoverItem.upper95}
              </span>
              <span>
                Drift:{' '}
                <strong
                  className={
                    (activeHoverItem.driftPercent || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }
                >
                  {(activeHoverItem.driftPercent || 0) >= 0 ? '+' : ''}
                  {activeHoverItem.driftPercent}%
                </strong>
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-slate-500">Date: {activeHoverItem.date}</span>
              <span>
                O: <strong className="text-white">${activeHoverItem.open}</strong>
              </span>
              <span>
                H: <strong className="text-emerald-400">${activeHoverItem.high}</strong>
              </span>
              <span>
                L: <strong className="text-rose-400">${activeHoverItem.low}</strong>
              </span>
              <span>
                C: <strong className="text-white">${activeHoverItem.close}</strong>
              </span>
              <span>
                Vol:{' '}
                <strong className="text-slate-300">
                  {((activeHoverItem.volume || 0) / 1000000).toFixed(2)}M
                </strong>
              </span>
              {activeHoverItem.rsi && (
                <span>
                  RSI: <strong className="text-indigo-300">{activeHoverItem.rsi}</strong>
                </span>
              )}
            </div>
          )
        ) : (
          <div className="flex items-center gap-2 text-slate-500">
            <Activity className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
            <span>Hover across candles to inspect OHLCV and ML confidence intervals</span>
          </div>
        )}
        <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-500">
          <span>Active Model:</span>
          <span className="font-semibold text-emerald-400 uppercase">{selectedModel}</span>
        </div>
      </div>

      {/* SVG Interactive Canvas */}
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-lg bg-[#0A0A0B] border border-slate-800 cursor-crosshair select-none"
      >
        <svg
          viewBox={`0 0 ${width} ${totalSvgHeight}`}
          className="w-full h-auto block"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <defs>
            {/* Gradients */}
            <linearGradient id="forecastGrad95" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
              <stop offset="50%" stopColor="#10b981" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
            </linearGradient>

            <linearGradient id="forecastGrad80" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.05" />
            </linearGradient>

            <linearGradient id="bollingerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.03" />
            </linearGradient>
          </defs>

          {/* Background Grid Lines */}
          {priceGridTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={0}
                y1={tick.y}
                x2={width}
                y2={tick.y}
                stroke="#1e293b"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={width - 5}
                y={tick.y - 3}
                fill="#64748b"
                fontSize="9"
                fontFamily="monospace"
                textAnchor="end"
              >
                ${tick.price}
              </text>
            </g>
          ))}

          {/* Volume Separator Line */}
          <line
            x1={0}
            y1={chartHeight}
            x2={width}
            y2={chartHeight}
            stroke="#334155"
            strokeWidth="1"
          />
          <text
            x={10}
            y={chartHeight + 14}
            fill="#475569"
            fontSize="9"
            fontFamily="monospace"
          >
            VOLUME PROFILE (MAX: {(maxVolume / 1000000).toFixed(1)}M)
          </text>

          {/* Volume Bars */}
          {filteredCandles.map((c, idx) => {
            const x = getX(idx);
            const y = getVolY(c.volume);
            const h = totalSvgHeight - 15 - y;
            const isUp = c.close >= c.open;
            return (
              <rect
                key={`vol-${idx}`}
                x={x - 2}
                y={y}
                width={Math.max(2, (width / totalPoints) * 0.65)}
                height={Math.max(1, h)}
                fill={isUp ? '#10b981' : '#f43f5e'}
                opacity={0.35}
              />
            );
          })}

          {/* Bollinger Band Shading */}
          {showBollinger && bollingerPaths && (
            <>
              <path
                d={bollingerPaths.upper}
                stroke="#6366f1"
                strokeWidth="1"
                strokeDasharray="2 2"
                fill="none"
                opacity={0.7}
              />
              <path
                d={bollingerPaths.lower}
                stroke="#6366f1"
                strokeWidth="1"
                strokeDasharray="2 2"
                fill="none"
                opacity={0.7}
              />
              <path
                d={bollingerPaths.middle}
                stroke="#818cf8"
                strokeWidth="1"
                fill="none"
                opacity={0.5}
              />
            </>
          )}

          {/* ML Forecast Confidence Cones */}
          {forecastPaths && (
            <g>
              {/* 95% Confidence Interval Fill */}
              <path
                d={forecastPaths.confidence95Path}
                fill="url(#forecastGrad95)"
                stroke="#10b981"
                strokeWidth="0.8"
                strokeDasharray="4 4"
                opacity={0.8}
              />
              {/* 80% Confidence Interval Fill */}
              <path
                d={forecastPaths.confidence80Path}
                fill="url(#forecastGrad80)"
                stroke="#10b981"
                strokeWidth="1"
                strokeDasharray="2 2"
                opacity={0.9}
              />
              {/* Center Predicted Trajectory */}
              <path
                d={forecastPaths.centerLineStr}
                stroke="#34d399"
                strokeWidth="2.2"
                strokeDasharray="5 3"
                fill="none"
              />

              {/* Forecast Horizon Vertical Boundary Marker */}
              <line
                x1={forecastPaths.lastHistX}
                y1={10}
                x2={forecastPaths.lastHistX}
                y2={chartHeight}
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="4 2"
                opacity={0.7}
              />
              <rect
                x={forecastPaths.lastHistX - 35}
                y={12}
                width={70}
                height={16}
                rx={3}
                fill="#064e3b"
                stroke="#10b981"
                strokeWidth="0.8"
              />
              <text
                x={forecastPaths.lastHistX}
                y={23}
                fill="#a7f3d0"
                fontSize="8.5"
                fontWeight="bold"
                fontFamily="monospace"
                textAnchor="middle"
              >
                ML FORECAST
              </text>

              {/* End Point Dot */}
              <circle
                cx={forecastPaths.finalForecastX}
                cy={forecastPaths.finalForecastY}
                r={4}
                fill="#34d399"
                stroke="#064e3b"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Historical Data: Candlesticks or Line */}
          {chartType === 'candlestick' ? (
            filteredCandles.map((c, idx) => {
              const x = getX(idx);
              const isUp = c.close >= c.open;
              const color = isUp ? '#10b981' : '#f43f5e';
              const yOpen = getY(c.open);
              const yClose = getY(c.close);
              const yHigh = getY(c.high);
              const yLow = getY(c.low);
              const candleWidth = Math.max(3, (width / totalPoints) * 0.7);

              const bodyY = Math.min(yOpen, yClose);
              const bodyH = Math.max(1.5, Math.abs(yClose - yOpen));

              return (
                <g key={`candle-${idx}`}>
                  {/* Wick */}
                  <line
                    x1={x}
                    y1={yHigh}
                    x2={x}
                    y2={yLow}
                    stroke={color}
                    strokeWidth="1.2"
                  />
                  {/* Body */}
                  <rect
                    x={x - candleWidth / 2}
                    y={bodyY}
                    width={candleWidth}
                    height={bodyH}
                    fill={isUp ? '#10b981' : '#f43f5e'}
                    rx={0.5}
                  />
                </g>
              );
            })
          ) : (
            <path
              d={(() => {
                let d = '';
                filteredCandles.forEach((c, idx) => {
                  const x = getX(idx);
                  const y = getY(c.close);
                  d += d ? ` L ${x} ${y}` : `M ${x} ${y}`;
                });
                return d;
              })()}
              stroke="#38bdf8"
              strokeWidth="2"
              fill="none"
            />
          )}

          {/* Moving Averages */}
          {showSMA20 && (
            <path d={sma20Path} stroke="#f59e0b" strokeWidth="1.6" fill="none" opacity={0.9} />
          )}
          {showEMA50 && (
            <path d={ema50Path} stroke="#06b6d4" strokeWidth="1.6" fill="none" opacity={0.9} />
          )}
          {showEMA200 && (
            <path d={ema200Path} stroke="#a855f7" strokeWidth="1.8" fill="none" opacity={0.9} />
          )}

          {/* Interactive Crosshair */}
          {hoverIndex !== null && (
            <g>
              {/* Vertical line */}
              <line
                x1={getX(hoverIndex)}
                y1={0}
                x2={getX(hoverIndex)}
                y2={totalSvgHeight - 15}
                stroke="#94a3b8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              {/* Highlight Point */}
              {hoverIndex < filteredCandles.length ? (
                <circle
                  cx={getX(hoverIndex)}
                  cy={getY(filteredCandles[hoverIndex].close)}
                  r={4.5}
                  fill="#38bdf8"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
              ) : (
                <circle
                  cx={getX(hoverIndex)}
                  cy={getY(forecast[hoverIndex - filteredCandles.length]?.predictedClose || 0)}
                  r={5}
                  fill="#10b981"
                  stroke="#022c22"
                  strokeWidth="2"
                />
              )}
            </g>
          )}
        </svg>
      </div>

      {/* Legend & Indicator Explanations */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-4 rounded bg-emerald-500"></span>
            <span>Bullish Candle</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-4 rounded bg-rose-500"></span>
            <span>Bearish Candle</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-4 rounded bg-amber-400"></span>
            <span>SMA-20</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-4 rounded bg-cyan-400"></span>
            <span>EMA-50</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-4 rounded bg-emerald-500/30 border border-dashed border-emerald-400"></span>
            <span>ML Confidence Interval (80% / 95%)</span>
          </div>
        </div>

        <div className="text-slate-400">
          Data resolution: Daily (1D) • Engine: NumPy / Torch Hybrid
        </div>
      </div>
    </div>
  );
};
