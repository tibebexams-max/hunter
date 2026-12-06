import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Crosshair,
  Minimize2,
  Play,
  Square,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useMemo } from 'react';
import type { ActivePosition, BrokerAccount, ClosedTrade, Timeframe } from '../types';

interface TradingTerminalProps {
  account: BrokerAccount;
  userLabel: string;
  isRunning: boolean;
  timeframe: Timeframe;
  onTimeframeChange: (tf: Timeframe) => void;
  onToggleBot: () => void;
  onEmergencyCloseAll: () => void;
  onMinimize: () => void;
  equity: number;
  startBalance: number;
  sessionSeconds: number;
  liveGoldPrice: number;
  feedConnected: boolean;
  realTimeClock: string;
  activePosition: ActivePosition | null;
  gridLevel: number;
  closedTrades: ClosedTrade[];
  lastToast: { id: number; amount: number } | null;
  tpHitModal: { id: number; amount: number; level: number } | null;
  onDismissTpModal: () => void;
}

const TIMEFRAMES: Timeframe[] = ['M1', 'M5', 'M15', 'M30', 'H1', 'H4'];

export function TradingTerminal({
  account,
  userLabel,
  isRunning,
  timeframe,
  onTimeframeChange,
  onToggleBot,
  onEmergencyCloseAll,
  onMinimize,
  equity,
  startBalance,
  sessionSeconds,
  liveGoldPrice,
  feedConnected,
  realTimeClock,
  activePosition,
  gridLevel,
  closedTrades,
  lastToast,
  tpHitModal,
  onDismissTpModal,
}: TradingTerminalProps) {
  const totalPnl = equity - startBalance;
  const multiplier = equity / startBalance;
  const goalPct = Math.min(100, Math.max(0, ((equity - startBalance) / (startBalance * 0.25)) * 100));

  const wins = closedTrades.filter((t) => t.pnl >= 0);
  const winRate = closedTrades.length > 0 ? Math.round((wins.length / closedTrades.length) * 100) : 100;
  const avgWin = wins.length > 0 ? wins.reduce((a, b) => a + b.pnl, 0) / wins.length : 0;

  const formattedTimer = useMemo(() => {
    const mins = Math.floor(sessionSeconds / 60);
    const secs = sessionSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [sessionSeconds]);

  // Build SVG path for active position price ticks
  const svgPath = useMemo(() => {
    if (!activePosition || activePosition.points.length < 2) return '';
    const pts = activePosition.points;
    const min = Math.min(...pts, activePosition.entryPrice) - 0.6;
    const max = Math.max(...pts, activePosition.tpPrice) + 0.6;
    const range = max - min || 1;
    return pts
      .map((val, idx) => {
        const x = (idx / (pts.length - 1)) * 280;
        const y = 74 - ((val - min) / range) * 62;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [activePosition]);

  const lastPointCoords = useMemo(() => {
    if (!activePosition || activePosition.points.length < 2) return { x: 280, y: 40 };
    const pts = activePosition.points;
    const min = Math.min(...pts, activePosition.entryPrice) - 0.6;
    const max = Math.max(...pts, activePosition.tpPrice) + 0.6;
    const range = max - min || 1;
    const last = pts[pts.length - 1];
    return {
      x: 280,
      y: 74 - ((last - min) / range) * 62,
    };
  }, [activePosition]);

  return (
    <div className="relative min-h-full bg-[#F4F5F0] px-4 pt-5 pb-8 space-y-3.5">
      {/* Top Bar (Grok Bot style) */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#111318] flex items-center justify-center shadow-xs">
            <Crosshair className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm font-bold text-slate-950 tracking-tight">
                HUNTER
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-800 font-mono-num text-[10px] font-bold">
                {account.symbol}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              {account.brokerName} · {userLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded-full bg-white border border-slate-900/8 flex items-center gap-1.5">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                feedConnected || isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
              }`}
            />
            <span className="font-mono-num text-[11px] font-semibold text-slate-700">
              {realTimeClock}
            </span>
          </div>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={onMinimize}
            title="Minimize to Floating HUD"
            className="w-9 h-9 rounded-xl bg-white border border-slate-900/10 flex items-center justify-center text-slate-700 cursor-pointer hover:bg-slate-50 shadow-xs"
          >
            <Minimize2 className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Hero Equity Card (Dark Obsidian like video.mp4) */}
      <div className="relative overflow-hidden rounded-3xl bg-[#111318] text-white p-4 shadow-lg border border-white/10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="text-xs font-semibold text-slate-300">
              GoldHarvester · {liveGoldPrice.toFixed(2)}
            </span>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full font-mono-num text-[10px] font-bold uppercase tracking-wider ${
              isRunning
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/10 text-slate-300'
            }`}
          >
            {isRunning ? `LIVE · ${timeframe} · ${formattedTimer}` : 'STANDBY'}
          </span>
        </div>

        <div className="flex items-baseline justify-between mt-1">
          <div>
            <p className="text-[11px] text-slate-400">
              Started with ${startBalance.toLocaleString()}
            </p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="font-mono-num text-[32px] font-bold tracking-tight leading-none">
                ${equity.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="text-right">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-xl font-mono-num text-xs font-bold ${
                totalPnl >= 0
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-rose-500 text-white'
              }`}
            >
              {multiplier.toFixed(2)}x
            </span>
            <p
              className={`font-mono-num text-xs font-semibold mt-1.5 ${
                totalPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {totalPnl >= 0 ? '+' : ''}
              ${totalPnl.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Floating Profit Toast Pill */}
        <AnimatePresence>
          {lastToast && (
            <motion.div
              key={lastToast.id}
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.9 }}
              className="absolute top-3 right-20 px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 font-mono-num text-[11px] font-bold shadow-md"
            >
              +${lastToast.amount.toFixed(2)}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Session Goal Progress Bar */}
        <div className="mt-3.5 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between text-[10px] font-mono-num text-slate-400 mb-1.5">
            <span>SESSION GOAL (+25%)</span>
            <span className="text-emerald-400 font-semibold">{goalPct.toFixed(0)}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <motion.div
              animate={{ width: `${goalPct}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
            />
          </div>
        </div>
      </div>

      {/* Timeframe + Start/Stop Control */}
      <div className="rounded-2xl bg-white border border-slate-900/8 p-3.5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            XAUUSD Timeframe
          </span>
          <span className="font-mono-num text-[11px] font-semibold text-emerald-600">
            {timeframe} Selected
          </span>
        </div>

        <div className="grid grid-cols-6 gap-1">
          {TIMEFRAMES.map((tf) => {
            const active = timeframe === tf;
            return (
              <button
                key={tf}
                type="button"
                disabled={isRunning}
                onClick={() => onTimeframeChange(tf)}
                className={`py-1.5 rounded-lg font-mono-num text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#111318] text-amber-400 shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                } ${isRunning && !active ? 'opacity-45 cursor-not-allowed' : ''}`}
              >
                {tf}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onToggleBot}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors ${
              isRunning
                ? 'bg-rose-500 text-white hover:bg-rose-600'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {isRunning ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>STOP BOT</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>START HUNTING</span>
              </>
            )}
          </motion.button>

          {activePosition && (
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={onEmergencyCloseAll}
              className="py-3 px-3.5 rounded-xl bg-slate-900 text-amber-400 font-mono-num text-[11px] font-bold cursor-pointer hover:bg-slate-800 transition-colors"
            >
              CLOSE ALL
            </motion.button>
          )}
        </div>
      </div>

      {/* Live Active Basket Card (video2.mp4 inspired) */}
      <div className="rounded-2xl bg-white border border-slate-900/8 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center font-mono-num text-[11px] font-bold text-amber-800">
              Au
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono-num text-xs font-bold text-slate-900">
                  {account.symbol}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono-num text-[10px] font-semibold text-slate-600">
                  GRID L{gridLevel}/10
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono-num">
                {activePosition
                  ? `ENTRY ${activePosition.entryPrice.toFixed(2)} · LOT ${activePosition.lotSize}`
                  : 'Waiting for start signal'}
              </p>
            </div>
          </div>

          {activePosition ? (
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-700 font-mono-num text-[10px] font-bold">
              {activePosition.side} · {timeframe}
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 font-mono-num text-[10px] font-semibold">
              IDLE
            </span>
          )}
        </div>

        {/* Live Price Path SVG */}
        <div className="relative h-20 w-full rounded-xl bg-slate-50/80 border border-slate-100 overflow-hidden my-2 flex items-center justify-center">
          {activePosition ? (
            <svg viewBox="0 0 280 80" className="w-full h-full overflow-visible">
              {/* Target Line */}
              <line
                x1="0"
                y1="14"
                x2="280"
                y2="14"
                stroke="#10b981"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.55"
              />
              <path
                d={svgPath}
                fill="none"
                stroke={activePosition.unrealizedPnl >= 0 ? '#10b981' : '#f59e0b'}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx={lastPointCoords.x}
                cy={lastPointCoords.y}
                r="4"
                fill={activePosition.unrealizedPnl >= 0 ? '#10b981' : '#f59e0b'}
              />
            </svg>
          ) : (
            <div className="flex items-center gap-1.5 text-slate-400 text-xs">
              <Activity className="w-3.5 h-3.5" />
              <span>Tap Start Hunting to open XAUUSD grid</span>
            </div>
          )}
        </div>

        {activePosition && (
          <div className="flex items-end justify-between pt-1">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Unrealized Basket
              </p>
              <p
                className={`font-mono-num text-xl font-bold ${
                  activePosition.unrealizedPnl >= 0 ? 'text-emerald-600' : 'text-rose-500'
                }`}
              >
                {activePosition.unrealizedPnl >= 0 ? '+' : ''}
                ${activePosition.unrealizedPnl.toFixed(2)}
              </p>
            </div>
            <div className="w-32">
              <div className="flex justify-between text-[10px] font-mono-num text-slate-500 mb-1">
                <span>TO TP</span>
                <span>{activePosition.progressToTp.toFixed(0)}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <motion.div
                  animate={{ width: `${activePosition.progressToTp}%` }}
                  className="h-full bg-emerald-500 rounded-full"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* EVERY CLOSE Lollipop Chart (Exact signature from video2.mp4) */}
      <div className="rounded-2xl bg-white border border-slate-900/8 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-slate-500">
            EVERY CLOSE
          </span>
          <div className="flex items-center gap-2 font-mono-num text-[11px]">
            <span className="font-bold text-slate-900">{winRate}%</span>
            <span className="text-slate-400">
              {wins.length}W · {closedTrades.length - wins.length}L
            </span>
          </div>
        </div>

        {/* Stem / Lollipop Visual */}
        <div className="h-16 flex items-center justify-between gap-1 px-1 border-y border-slate-100 relative">
          <div className="absolute left-0 right-0 top-1/2 h-px bg-slate-200/80" />
          {closedTrades.slice(-14).map((trade) => {
            const isWin = trade.pnl >= 0;
            const height = Math.min(24, Math.max(8, Math.abs(trade.pnl) * 5));
            return (
              <div key={trade.id} className="flex-1 flex flex-col items-center justify-center h-full relative z-10">
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  className={`w-[2px] rounded-full ${
                    isWin ? 'bg-emerald-500 mb-auto mt-auto' : 'bg-rose-500'
                  }`}
                  style={{
                    height: `${height}px`,
                    transform: isWin ? `translateY(-${height / 2}px)` : `translateY(${height / 2}px)`,
                  }}
                />
                <div
                  className={`w-2 h-2 rounded-full ${isWin ? 'bg-emerald-500' : 'bg-rose-500'}`}
                  style={{
                    transform: isWin ? `translateY(-${height}px)` : `translateY(${height}px)`,
                  }}
                />
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-2.5 text-[11px] font-mono-num">
          <span className="text-emerald-600 font-semibold">
            avg win +${avgWin.toFixed(2)}
          </span>
          <span className="text-slate-400">Live Session History</span>
        </div>
      </div>

      {/* Latest Closes Feed */}
      <div className="rounded-2xl bg-white border border-slate-900/8 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-bold text-slate-900">Latest Executions</span>
          <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
        </div>
        <div className="space-y-2">
          {closedTrades.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">
              No trades closed yet this session
            </p>
          ) : (
            closedTrades.slice(0, 4).map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
                  <Zap className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <div>
                  <p className="font-mono-num text-xs font-bold text-slate-900">
                    {account.symbol} · {t.side}
                  </p>
                  <p className="font-mono-num text-[10px] text-slate-400">
                    {t.timeframe} · {t.closedAt}
                  </p>
                </div>
              </div>
              <span
                className={`font-mono-num text-xs font-bold ${
                  t.pnl >= 0 ? 'text-emerald-600' : 'text-rose-500'
                }`}
              >
                {t.pnl >= 0 ? '+' : ''}
                ${t.pnl.toFixed(2)}
              </span>
            </div>
            ))
          )}
        </div>
      </div>

      {/* TP Hit Celebration Modal (video1.mp4 inspired) */}
      <AnimatePresence>
        {tpHitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onDismissTpModal}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-5"
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[320px] rounded-3xl bg-white p-6 text-center shadow-2xl border border-slate-900/10"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 font-mono-num text-[11px] font-bold mb-3">
                BASKET TARGET HIT
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-950">PROFIT TAKEN</h3>
              <p className="font-mono-num text-4xl font-bold text-emerald-600 mt-2">
                +${tpHitModal.amount.toFixed(2)}
              </p>
              <p className="text-xs text-slate-500 mt-1.5">
                {account.symbol} · Closed Grid Level {tpHitModal.level}
              </p>
              <button
                type="button"
                onClick={onDismissTpModal}
                className="mt-5 w-full py-3 rounded-2xl bg-[#111318] text-white font-semibold text-xs cursor-pointer"
              >
                Keep Hunting
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
