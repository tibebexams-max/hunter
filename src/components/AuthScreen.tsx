import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Lock, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { OWNER_LICENSE_KEY, verifyAndBindLicense } from '../utils/license';

interface AuthScreenProps {
  onBack: () => void;
  onAuthenticated: (userLabel: string) => void;
}

export function AuthScreen({ onBack, onAuthenticated }: AuthScreenProps) {
  const [licenseKey, setLicenseKey] = useState('');
  const [status, setStatus] = useState<'idle' | 'verifying' | 'verified'>('idle');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatus('verifying');

    const res = await verifyAndBindLicense(licenseKey);
    if (!res.valid) {
      setStatus('idle');
      setError(res.message);
      return;
    }

    setStatus('verified');
    setTimeout(() => {
      const label = res.isOwner
        ? 'Owner'
        : `Key ${licenseKey.trim().slice(-8).toUpperCase()}`;
      onAuthenticated(label);
    }, 600);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col justify-between min-h-full px-5 pt-7 pb-7 bg-[#F4F5F0]"
    >
      <div>
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-white border border-slate-900/10 flex items-center justify-center text-slate-700 cursor-pointer hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="font-mono-num text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
            Step 1 of 2
          </span>
        </div>

        <h2 className="font-display text-2xl font-bold text-slate-950 tracking-tight">
          Activate License
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Enter your HUNTER key. Each key locks to 1 device only.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          <div className="bg-white rounded-2xl border border-slate-900/8 px-3.5 py-3.5 flex items-center gap-3 shadow-xs">
            <KeyRound className="w-4 h-4 text-amber-600 shrink-0" />
            <input
              type="text"
              value={licenseKey}
              onChange={(e) => setLicenseKey(e.target.value.toUpperCase())}
              placeholder="HNT-XXXX-XXXX-XXXX"
              className="w-full font-mono-num text-sm tracking-wider bg-transparent outline-none text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <button
            type="button"
            onClick={() => setLicenseKey(OWNER_LICENSE_KEY)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 bg-amber-500/12 px-2.5 py-1 rounded-lg cursor-pointer hover:bg-amber-500/20"
          >
            <Sparkles className="w-3 h-3" />
            Use Owner Key
          </button>

          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-rose-600 font-medium px-1"
            >
              {error}
            </motion.p>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            disabled={status !== 'idle'}
            type="submit"
            className={`w-full mt-2 py-3.5 px-5 rounded-2xl font-semibold text-sm flex items-center justify-between shadow-md transition-colors cursor-pointer ${
              status === 'verified'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#111318] text-white hover:bg-slate-900'
            }`}
          >
            <span>
              {status === 'idle'
                ? 'Verify & Continue'
                : status === 'verifying'
                  ? 'Binding to device...'
                  : 'License Activated'}
            </span>
            {status === 'verified' ? (
              <CheckCircle2 className="w-5 h-5 text-white" />
            ) : (
              <ArrowRight className="w-4 h-4 text-amber-400" />
            )}
          </motion.button>
        </form>
      </div>

      <div className="mt-6 rounded-2xl bg-white/70 border border-slate-900/6 p-3.5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-slate-900/5 flex items-center justify-center shrink-0">
          <Lock className="w-4 h-4 text-slate-600" />
        </div>
        <p className="text-[11px] text-slate-500 leading-snug">
          1 license per trader. Bound to your device ID and synced with your Hugging Face bot server.
        </p>
      </div>
    </motion.div>
  );
}
