export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  close: number;
  volume: number;
}

export interface Index {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface Option {
  symbol: string;
  underlyingSymbol: string;
  strikePrice: number;
  expiryDate: string;
  optionType: 'CE' | 'PE';
  price: number;
  change: number;
  changePercent: number;
  openInterest: number;
  volume: number;
}

export interface Future {
  symbol: string;
  underlyingSymbol: string;
  expiryDate: string;
  price: number;
  change: number;
  changePercent: number;
  openInterest: number;
  volume: number;
}

export interface Trade {
  id: string;
  symbol: string;
  type: 'STOCK' | 'OPTION' | 'FUTURE';
  tradeType: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  timestamp: number;
  stopLoss?: number;
  target?: number;
  status: 'OPEN' | 'CLOSED' | 'TRIGGERED';
  pnl?: number;
  closedPrice?: number;
  closedTimestamp?: number;
}

export interface Portfolio {
  cash: number;
  trades: Trade[];
  holdings: Holding[];
  pnl: number;
}

export interface Holding {
  symbol: string;
  type: 'STOCK' | 'OPTION' | 'FUTURE';
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  pnl: number;
}

export interface Watchlist {
  id: string;
  name: string;
  symbols: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  portfolio: Portfolio;
  watchlists: Watchlist[];
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  timestamp: number;
  relatedSymbols?: string[];
}