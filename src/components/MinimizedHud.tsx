import { motion } from 'framer-motion';
import { Crosshair, Maximize2, Square } from 'lucide-react';
import type { Timeframe } from '../types';

interface MinimizedHudProps {
  symbol: string;
  timeframe: Timeframe;
  isRunning: boolean;
  sessionPnl: number;
  unrealizedPnl: number;
  onStop: () => void;
  onExpand: () => void;
}

export function MinimizedHud({
  symbol,
  timeframe,
  isRunning,
  sessionPnl,
  unrealizedPnl,
  onStop,
  onExpand,
}: MinimizedHudProps) {
  const liveTotal = sessionPnl + unrealizedPnl;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="min-h-full bg-gradient-to-b from-slate-900 via-slate-950 to-black text-white px-4 pt-6 pb-8 flex flex-col justify-between"
    >
      {/* Simulated Android Notification Shade Card */}
      <div>
        <p className="text-[10px] font-mono-num uppercase tracking-widest text-slate-400 text-center mb-4">
          Android Minimized View · Background Service
        </p>

        <motion.div
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="rounded-3xl bg-[#1A1D24] border border-white/10 p-4 shadow-xl"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-amber-400/15 flex items-center justify-center">
                <Crosshair className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <span className="text-xs font-bold tracking-tight">HUNTER</span>
              <span className="text-[10px] text-slate-400 font-mono-num">
                · {symbol} {timeframe}
              </span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full font-mono-num text-[10px] font-bold ${
                isRunning ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/10 text-slate-400'
              }`}
            >
              {isRunning ? 'RUNNING' : 'STOPPED'}
            </span>
          </div>

          <div className="flex items-baseline justify-between my-2">
            <div>
              <p className="text-[11px] text-slate-400">Live Session P/L</p>
              <p
                className={`font-mono-num text-2xl font-bold ${
                  liveTotal >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {liveTotal >= 0 ? '+' : ''}
                ${liveTotal.toFixed(2)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-400">Floating</p>
              <p className="font-mono-num text-xs font-semibold text-slate-200">
                {unrealizedPnl >= 0 ? '+' : ''}
                ${unrealizedPnl.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onStop}
              disabled={!isRunning}
              className={`py-2 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                isRunning
                  ? 'bg-rose-500 text-white hover:bg-rose-600'
                  : 'bg-white/5 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Stop Bot</span>
            </button>
            <button
              type="button"
              onClick={onExpand}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Open App</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Draggable Floating Mini-Pill Overlay */}
      <div className="flex flex-col items-center">
        <p className="text-[11px] text-slate-500 mb-3">Floating Overlay Pill</p>
        <motion.div
          drag
          dragConstraints={{ left: -60, right: 60, top: -180, bottom: 20 }}
          whileDrag={{ scale: 1.04 }}
          className="cursor-grab active:cursor-grabbing rounded-full bg-[#111318] border border-white/15 pl-3.5 pr-2 py-2 flex items-center gap-3 shadow-2xl"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
            }`}
          />
          <span className="font-mono-num text-xs font-bold text-amber-400">{symbol}</span>
          <span
            className={`font-mono-num text-xs font-bold ${
              liveTotal >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {liveTotal >= 0 ? '+' : ''}
            ${liveTotal.toFixed(2)}
          </span>
          <button
            type="button"
            onClick={isRunning ? onStop : onExpand}
            className={`px-2.5 py-1 rounded-full font-mono-num text-[10px] font-bold cursor-pointer ${
              isRunning ? 'bg-rose-500 text-white' : 'bg-white text-slate-950'
            }`}
          >
            {isRunning ? 'STOP' : 'OPEN'}
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
