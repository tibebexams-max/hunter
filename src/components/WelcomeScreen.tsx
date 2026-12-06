import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Crosshair } from 'lucide-react';
import { useState } from 'react';
import { Lifestyle3DScene } from './Lifestyle3DScene';

interface WelcomeScreenProps {
  liveGoldPrice: number;
  onContinue: () => void;
}

export function WelcomeScreen({ liveGoldPrice, onContinue }: WelcomeScreenProps) {
  const [step, setStep] = useState<'intro' | 'why'>('intro');
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35 }}
      className="relative flex flex-col justify-between min-h-full px-5 pt-8 pb-7 bg-[#F4F5F0] text-slate-950 overflow-hidden"
    >
      {/* Subtle Light-Mode Ambient Gold Glow */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.55, 0.35] }}
        transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-amber-300/35 blur-3xl"
      />

      {/* Top Live Feed Pill */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="relative z-10 flex items-center justify-between"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-900/8 shadow-xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="text-[10px] font-mono-num font-semibold tracking-widest text-slate-700 uppercase">
            MT5 LIVE
          </span>
        </div>

        <div className="px-3 py-1.5 rounded-full bg-[#111318] text-white flex items-center gap-2 shadow-xs">
          <span className="text-[10px] font-mono-num font-bold tracking-wider text-amber-400">
            XAUUSD
          </span>
          <span className="font-mono-num text-xs font-bold">
            {liveGoldPrice.toFixed(2)}
          </span>
        </div>
      </motion.div>

      {/* Hero Typography or Why Trade / Why HUNTER */}
      <AnimatePresence mode="wait">
        {step === 'intro' ? (
          <motion.div
            key="intro-text"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 mt-5 flex flex-col items-start"
          >
            <p className="text-[11px] font-mono-num uppercase tracking-[0.24em] text-amber-700 font-semibold mb-1.5">
              LOCK · EXECUTE · HARVEST
            </p>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-[50px] leading-[0.92] font-bold tracking-tight text-slate-950">
                HUNTER
              </h1>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 14, ease: 'linear' }}
                className="w-10 h-10 rounded-2xl bg-[#111318] flex items-center justify-center shadow-md border border-amber-400/30"
              >
                <Crosshair className="w-5 h-5 text-amber-400" />
              </motion.div>
            </div>
            <p className="mt-2.5 text-[14px] leading-relaxed text-slate-600 max-w-[310px]">
              Automated XAUUSD grid execution built for speed. Pick your timeframe, connect MT5, and track live profit even when minimized.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="why-cards"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 mt-5 grid grid-cols-2 gap-2.5"
          >
            <div className="rounded-2xl bg-white border border-slate-900/8 p-3.5 shadow-xs">
              <p className="text-[10px] font-mono-num uppercase tracking-wider text-amber-700 font-bold mb-1">
                Why Trade Gold
              </p>
              <p className="text-xs font-semibold text-slate-900 leading-snug">
                High daily liquidity and clean XAUUSD volatility 24/5.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-900/8 p-3.5 shadow-xs">
              <p className="text-[10px] font-mono-num uppercase tracking-wider text-emerald-700 font-bold mb-1">
                Why HUNTER
              </p>
              <p className="text-xs font-semibold text-slate-900 leading-snug">
                Zero-emotion grid execution with instant Stop & Close All.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Real-Time 3D Scene */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="relative z-10 my-auto py-3 w-full"
      >
        <div className="relative">
          <Lifestyle3DScene cameraView={step === 'why' ? 'overShoulder' : 'overview'} />
          <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-[#111318]/80 backdrop-blur-md text-white font-mono-num text-[10px] font-semibold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>{step === 'why' ? 'TRADER VIEW' : 'TRADE ANYWHERE'}</span>
          </div>
        </div>
      </motion.div>

      {/* Bottom CTA */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="relative z-10"
      >
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => (step === 'intro' ? setStep('why') : onContinue())}
          className="w-full py-3.5 px-5 rounded-2xl bg-[#111318] text-white font-bold text-[15px] flex items-center justify-between shadow-lg cursor-pointer hover:bg-slate-900 transition-all"
        >
          <span>{step === 'intro' ? 'Next' : 'Enter Terminal'}</span>
          <span className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
            <ArrowRight className="w-4 h-4 text-amber-400" />
          </span>
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
