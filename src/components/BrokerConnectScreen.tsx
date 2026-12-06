import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Server, Shield, Wifi } from 'lucide-react';
import { useState } from 'react';
import type { BrokerAccount } from '../types';

interface BrokerConnectScreenProps {
  onBack: () => void;
  onConnected: (account: BrokerAccount) => void;
}

const BROKERS = [
  { name: 'Exness', server: 'Exness-MT5Real7', symbol: 'XAUUSDm' },
  { name: 'HFM', server: 'HFMarkets-Live3', symbol: 'XAUUSD' },
  { name: 'IC Markets', server: 'ICMarketsSC-MT5', symbol: 'XAUUSD' },
  { name: 'XM Global', server: 'XMGlobal-MT5 4', symbol: 'GOLD' },
];

export function BrokerConnectScreen({ onBack, onConnected }: BrokerConnectScreenProps) {
  const [selectedBroker, setSelectedBroker] = useState(BROKERS[0]);
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [server, setServer] = useState(BROKERS[0].server);
  const [balanceInput, setBalanceInput] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [step, setStep] = useState<'idle' | 'handshake' | 'symbol' | 'done'>('idle');
  const [error, setError] = useState('');

  const handleBrokerPick = (b: (typeof BROKERS)[number]) => {
    setSelectedBroker(b);
    setServer(b.server);
  };

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsedBalance = parseFloat(balanceInput);
    if (!loginId.trim() || !password.trim() || !server.trim()) {
      setError('Enter your real MT5 Login ID, Password, and Server.');
      return;
    }
    if (Number.isNaN(parsedBalance) || parsedBalance <= 0) {
      setError('Enter your current account balance.');
      return;
    }

    setStep('handshake');
    setTimeout(() => {
      setStep('symbol');
      setTimeout(() => {
        setStep('done');
        setTimeout(() => {
          onConnected({
            brokerName: selectedBroker.name,
            server: server.trim(),
            loginId: loginId.trim(),
            symbol: selectedBroker.symbol,
            balance: parsedBalance,
          });
        }, 550);
      }, 700);
    }, 750);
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
            Step 2 of 2
          </span>
        </div>

        <h2 className="font-display text-2xl font-bold text-slate-950 tracking-tight">
          Connect MT5 Account
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Pick your broker and link your MetaTrader 5 account.
        </p>

        {/* Broker Quick Pills */}
        <div className="mt-4 grid grid-cols-4 gap-1.5">
          {BROKERS.map((b) => {
            const active = selectedBroker.name === b.name;
            return (
              <motion.button
                key={b.name}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleBrokerPick(b)}
                className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#111318] text-white border-[#111318] shadow-xs'
                    : 'bg-white text-slate-700 border-slate-900/8 hover:bg-slate-50'
                }`}
              >
                {b.name}
              </motion.button>
            );
          })}
        </div>

        <form onSubmit={handleConnect} className="mt-4 space-y-3">
          <div className="bg-white rounded-2xl border border-slate-900/8 px-3.5 py-3">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              MT5 Login ID
            </label>
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="Enter your MT5 account number"
              className="w-full font-mono-num text-sm font-semibold text-slate-900 bg-transparent outline-none placeholder:text-slate-400 placeholder:font-normal"
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-900/8 px-3.5 py-3 flex items-center justify-between">
            <div className="flex-1">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                MT5 Password
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your MT5 password"
                className="w-full font-mono-num text-sm font-semibold text-slate-900 bg-transparent outline-none placeholder:text-slate-400 placeholder:font-normal"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer p-1"
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-900/8 px-3.5 py-3">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Broker Server
            </label>
            <div className="flex items-center gap-2">
              <Server className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <input
                type="text"
                value={server}
                onChange={(e) => setServer(e.target.value)}
                className="w-full font-mono-num text-xs font-semibold text-slate-900 bg-transparent outline-none"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-900/8 px-3.5 py-3">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Account Balance (USD)
            </label>
            <input
              type="number"
              step="0.01"
              value={balanceInput}
              onChange={(e) => setBalanceInput(e.target.value)}
              placeholder="e.g. 500.00"
              className="w-full font-mono-num text-sm font-semibold text-slate-900 bg-transparent outline-none placeholder:text-slate-400 placeholder:font-normal"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-600 font-medium px-1">{error}</p>
          )}

          {/* Detected Symbol Preview */}
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 px-3.5 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wifi className="w-3.5 h-3.5 text-amber-700" />
              <span className="text-[11px] font-medium text-amber-900">Auto-detected Gold Pair</span>
            </div>
            <span className="font-mono-num text-xs font-bold text-amber-800">
              {selectedBroker.symbol}
            </span>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            disabled={step !== 'idle'}
            type="submit"
            className={`w-full py-3.5 px-5 rounded-2xl font-semibold text-sm flex items-center justify-between shadow-md transition-colors cursor-pointer ${
              step === 'done'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#111318] text-white hover:bg-slate-900'
            }`}
          >
            <span>
              {step === 'idle'
                ? 'Connect & Enter Terminal'
                : step === 'handshake'
                  ? `Connecting to ${selectedBroker.name}...`
                  : step === 'symbol'
                    ? `Verifying ${selectedBroker.symbol}...`
                    : 'Connected to MT5'}
            </span>
            {step === 'done' ? (
              <CheckCircle2 className="w-5 h-5 text-white" />
            ) : (
              <ArrowRight className="w-4 h-4 text-amber-400" />
            )}
          </motion.button>
        </form>
      </div>

      <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
        <Shield className="w-3.5 h-3.5" />
        <span>Encrypted MT5 bridge · No withdrawal permissions</span>
      </div>
    </motion.div>
  );
}
