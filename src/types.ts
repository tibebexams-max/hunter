export type ScreenStep = 'welcome' | 'auth' | 'broker' | 'terminal';

export type Timeframe = 'M1' | 'M5' | 'M15' | 'M30' | 'H1' | 'H4';

export interface BrokerAccount {
  brokerName: string;
  server: string;
  loginId: string;
  symbol: string;
  balance: number;
}

export interface ActivePosition {
  id: string;
  side: 'LONG' | 'SHORT';
  symbol: string;
  timeframe: Timeframe;
  lotSize: number;
  entryPrice: number;
  currentPrice: number;
  tpPrice: number;
  slPrice: number;
  unrealizedPnl: number;
  progressToTp: number; // 0 to 100
  points: number[]; // recent price ticks for live SVG chart
}

export interface ClosedTrade {
  id: string;
  side: 'LONG' | 'SHORT';
  timeframe: Timeframe;
  lotSize: number;
  pnl: number;
  pct: number;
  closedAt: string;
  entryPrice: number;
  exitPrice: number;
}
