import { AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { BrokerConnectScreen } from './components/BrokerConnectScreen';
import { MinimizedHud } from './components/MinimizedHud';
import { TradingTerminal } from './components/TradingTerminal';
import { WelcomeScreen } from './components/WelcomeScreen';
import type { ActivePosition, BrokerAccount, ClosedTrade, ScreenStep, Timeframe } from './types';

const INITIAL_TRADES: ClosedTrade[] = [];

export function App() {
  const [screen, setScreen] = useState<ScreenStep>('welcome');
  const [userLabel, setUserLabel] = useState('Trader');
  const [account, setAccount] = useState<BrokerAccount>({
    brokerName: '',
    server: '',
    loginId: '',
    symbol: 'XAUUSD',
    balance: 0,
  });

  const [isRunning, setIsRunning] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [timeframe, setTimeframe] = useState<Timeframe>('M15');
  const targetProfit = 1.5;
  const [equity, setEquity] = useState(1240.0);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [liveGoldPrice, setLiveGoldPrice] = useState(2648.5);
  const [feedConnected, setFeedConnected] = useState(false);
  const [realTimeClock, setRealTimeClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  );
  const [gridLevel, setGridLevel] = useState(1);
  const [activePosition, setActivePosition] = useState<ActivePosition | null>(null);
  const [closedTrades, setClosedTrades] = useState<ClosedTrade[]>(INITIAL_TRADES);
  const [lastToast, setLastToast] = useState<{ id: number; amount: number } | null>(null);
  const [tpHitModal, setTpHitModal] = useState<{ id: number; amount: number; level: number } | null>(null);

  // Real-time local clock
  useEffect(() => {
    const id = setInterval(() => {
      setRealTimeClock(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Real-time Gold (PAXGUSDT) WebSocket feed ($0 public stream)
  useEffect(() => {
    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket('wss://stream.binance.com:9443/ws/paxgusdt@trade');
      ws.onopen = () => setFeedConnected(true);
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data?.p) {
          setLiveGoldPrice(Number(parseFloat(data.p).toFixed(2)));
        }
      };
      ws.onerror = () => setFeedConnected(false);
      ws.onclose = () => setFeedConnected(false);
    } catch {
      setFeedConnected(false);
    }
    return () => {
      ws?.close();
    };
  }, []);

  // Live GoldHarvester simulation loop when bot is running
  useEffect(() => {
    if (!isRunning) return;

    const timerId = setInterval(() => {
      setSessionSeconds((s) => s + 1);
    }, 1000);

    const tickId = setInterval(() => {
      setActivePosition((prev) => {
        if (!prev) {
          const entry = 2648.5;
          return {
            id: `pos-${Date.now()}`,
            side: 'LONG',
            symbol: account.symbol,
            timeframe,
            lotSize: 0.1,
            entryPrice: entry,
            currentPrice: entry,
            tpPrice: entry + 1.5,
            slPrice: entry - 5.0,
            unrealizedPnl: 0,
            progressToTp: 8,
            points: [entry - 0.1, entry, entry + 0.05],
          };
        }

        const drift = (Math.random() - 0.38) * 0.42;
        const nextPrice = Number((prev.currentPrice + drift).toFixed(2));
        const nextPnl = Number(((nextPrice - prev.entryPrice) * 1.15 * gridLevel).toFixed(2));
        const nextPts = [...prev.points.slice(-18), nextPrice];
        const progress = Math.min(100, Math.max(0, (nextPnl / targetProfit) * 100));

        // Basket TP hit (GoldHarvester CheckAndCloseBasket)
        if (nextPnl >= targetProfit) {
          const realized = Number(nextPnl.toFixed(2));
          setEquity((eq) => Number((eq + realized).toFixed(2)));
          setLastToast({ id: Date.now(), amount: realized });
          setTpHitModal({ id: Date.now(), amount: realized, level: gridLevel });
          setClosedTrades((list) => [
            {
              id: `t-${Date.now()}`,
              side: prev.side,
              timeframe,
              lotSize: prev.lotSize,
              pnl: realized,
              pct: Number(((realized / equity) * 100).toFixed(2)),
              closedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              entryPrice: prev.entryPrice,
              exitPrice: nextPrice,
            },
            ...list,
          ]);
          setGridLevel(1);
          return null;
        }

        // Simulate grid level addition if price dips
        if (nextPnl < -1.2 * gridLevel && gridLevel < 5) {
          setGridLevel((l) => l + 1);
        }

        return {
          ...prev,
          currentPrice: nextPrice,
          unrealizedPnl: nextPnl,
          progressToTp: progress,
          points: nextPts,
        };
      });
    }, 950);

    return () => {
      clearInterval(timerId);
      clearInterval(tickId);
    };
  }, [isRunning, account.symbol, timeframe, targetProfit, gridLevel, equity]);

  const handleToggleBot = () => {
    if (isRunning) {
      setIsRunning(false);
      setActivePosition(null);
      setGridLevel(1);
    } else {
      setIsRunning(true);
    }
  };

  const handleEmergencyCloseAll = () => {
    if (activePosition) {
      const realized = Number(activePosition.unrealizedPnl.toFixed(2));
      setEquity((eq) => Number((eq + realized).toFixed(2)));
      setClosedTrades((list) => [
        {
          id: `t-${Date.now()}`,
          side: activePosition.side,
          timeframe,
          lotSize: activePosition.lotSize,
          pnl: realized,
          pct: Number(((realized / equity) * 100).toFixed(2)),
          closedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          entryPrice: activePosition.entryPrice,
          exitPrice: activePosition.currentPrice,
        },
        ...list,
      ]);
    }
    setIsRunning(false);
    setActivePosition(null);
    setGridLevel(1);
  };

  return (
    <div className="min-h-screen w-full bg-[#E3E5DD] flex items-center justify-center sm:py-6 px-0 sm:px-4">
      {/* Android Phone Shell */}
      <div className="w-full max-w-[412px] h-screen sm:h-[820px] sm:rounded-[40px] bg-[#F4F5F0] sm:border-[6px] sm:border-[#111318] shadow-2xl overflow-y-auto no-scrollbar relative">
        <AnimatePresence mode="wait">
          {screen === 'welcome' && (
            <WelcomeScreen
              key="welcome"
              liveGoldPrice={liveGoldPrice}
              onContinue={() => setScreen('auth')}
            />
          )}

          {screen === 'auth' && (
            <AuthScreen
              key="auth"
              onBack={() => setScreen('welcome')}
              onAuthenticated={(label) => {
                setUserLabel(label);
                setScreen('broker');
              }}
            />
          )}

          {screen === 'broker' && (
            <BrokerConnectScreen
              key="broker"
              onBack={() => setScreen('auth')}
              onConnected={(acc) => {
                setAccount(acc);
                setEquity(acc.balance);
                setScreen('terminal');
              }}
            />
          )}

          {screen === 'terminal' && !isMinimized && (
            <TradingTerminal
              key="terminal"
              account={account}
              userLabel={userLabel}
              isRunning={isRunning}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
              onToggleBot={handleToggleBot}
              onEmergencyCloseAll={handleEmergencyCloseAll}
              onMinimize={() => setIsMinimized(true)}
              equity={Number((equity + (activePosition?.unrealizedPnl ?? 0)).toFixed(2))}
              startBalance={account.balance}
              sessionSeconds={sessionSeconds}
              liveGoldPrice={liveGoldPrice}
              feedConnected={feedConnected}
              realTimeClock={realTimeClock}
              activePosition={activePosition}
              gridLevel={gridLevel}
              closedTrades={closedTrades}
              lastToast={lastToast}
              tpHitModal={tpHitModal}
              onDismissTpModal={() => setTpHitModal(null)}
            />
          )}

          {screen === 'terminal' && isMinimized && (
            <MinimizedHud
              key="minimized"
              symbol={account.symbol}
              timeframe={timeframe}
              isRunning={isRunning}
              sessionPnl={equity - account.balance}
              unrealizedPnl={activePosition?.unrealizedPnl ?? 0}
              onStop={() => {
                setIsRunning(false);
                setActivePosition(null);
              }}
              onExpand={() => setIsMinimized(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;
