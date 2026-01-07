import { create } from 'zustand';
import { User, Portfolio, Trade, Watchlist, Stock, Option, Future, Index, Holding } from '../types';
import { fetchStockBySymbol, fetchOptionBySymbol, fetchFutureBySymbol } from '../services/api';

interface AppState {
  user: User | null;
  stocks: Stock[];
  options: Option[];
  futures: Future[];
  indices: Index[];
  isLoading: boolean;
  selectedSymbol: string | null;
  selectedType: 'STOCK' | 'OPTION' | 'FUTURE' | null;
  
  // Actions
  setUser: (user: User) => void;
  setStocks: (stocks: Stock[]) => void;
  setOptions: (options: Option[]) => void;
  setFutures: (futures: Future[]) => void;
  setIndices: (indices: Index[]) => void;
  setIsLoading: (isLoading: boolean) => void;
  setSelectedSymbol: (symbol: string | null) => void;
  setSelectedType: (type: 'STOCK' | 'OPTION' | 'FUTURE' | null) => void;
  
  // Portfolio actions
  addTrade: (trade: Omit<Trade, 'id' | 'timestamp' | 'status'>) => Promise<void>;
  closeTrade: (tradeId: string, closedPrice: number) => void;
  updateTradeStopLoss: (tradeId: string, stopLoss: number | undefined) => void;
  updateTradeTarget: (tradeId: string, target: number | undefined) => void;
  
  // Watchlist actions
  addWatchlist: (name: string) => void;
  removeWatchlist: (id: string) => void;
  addToWatchlist: (watchlistId: string, symbol: string) => void;
  removeFromWatchlist: (watchlistId: string, symbol: string) => void;
  
  // Check for stop loss and target triggers
  checkTriggers: () => Promise<void>;
}

// Generate a unique ID
const generateId = () => Math.random().toString(36).substring(2, 15);

// Initial portfolio
const initialPortfolio: Portfolio = {
  cash: 1000000, // 10 Lakhs
  trades: [],
  holdings: [],
  pnl: 0
};

// Initial user
const initialUser: User = {
  id: generateId(),
  name: 'Demo User',
  email: 'demo@example.com',
  portfolio: initialPortfolio,
  watchlists: [
    {
      id: generateId(),
      name: 'Default',
      symbols: ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'NIFTY22300CE']
    }
  ]
};

export const useAppStore = create<AppState>((set, get) => ({
  user: initialUser,
  stocks: [],
  options: [],
  futures: [],
  indices: [],
  isLoading: false,
  selectedSymbol: null,
  selectedType: null,
  
  setUser: (user) => set({ user }),
  setStocks: (stocks) => set({ stocks }),
  setOptions: (options) => set({ options }),
  setFutures: (futures) => set({ futures }),
  setIndices: (indices) => set({ indices }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),
  setSelectedType: (type) => set({ selectedType: type }),
  
  addTrade: async (trade) => {
    const { user } = get();
    if (!user) return;
    
    const newTrade: Trade = {
      ...trade,
      id: generateId(),
      timestamp: Date.now(),
      status: 'OPEN'
    };
    
    // Calculate total cost
    const totalCost = newTrade.price * newTrade.quantity;
    
    // Check if user has enough cash for buy trades
    if (newTrade.tradeType === 'BUY' && user.portfolio.cash < totalCost) {
      alert('Insufficient funds');
      return;
    }
    
    // Update cash based on trade type
    const updatedCash = newTrade.tradeType === 'BUY' 
      ? user.portfolio.cash - totalCost
      : user.portfolio.cash + totalCost;
    
    // Update holdings
    let updatedHoldings = [...user.portfolio.holdings];
    const existingHoldingIndex = updatedHoldings.findIndex(
      h => h.symbol === newTrade.symbol && h.type === newTrade.type
    );
    
    if (existingHoldingIndex >= 0) {
      const holding = updatedHoldings[existingHoldingIndex];
      
      if (newTrade.tradeType === 'BUY') {
        // Update average price and quantity for buy
        const newQuantity = holding.quantity + newTrade.quantity;
        const newAveragePrice = (holding.averagePrice * holding.quantity + newTrade.price * newTrade.quantity) / newQuantity;
        
        updatedHoldings[existingHoldingIndex] = {
          ...holding,
          quantity: newQuantity,
          averagePrice: newAveragePrice,
        };
      } else {
        // Reduce quantity for sell
        const newQuantity = holding.quantity - newTrade.quantity;
        
        if (newQuantity <= 0) {
          // Remove holding if quantity becomes zero or negative
          updatedHoldings = updatedHoldings.filter((_, index) => index !== existingHoldingIndex);
        } else {
          updatedHoldings[existingHoldingIndex] = {
            ...holding,
            quantity: newQuantity
          };
        }
      }
    } else if (newTrade.tradeType === 'BUY') {
      // Add new holding for buy
      updatedHoldings.push({
        symbol: newTrade.symbol,
        type: newTrade.type,
        quantity: newTrade.quantity,
        averagePrice: newTrade.price,
        currentPrice: newTrade.price,
        pnl: 0
      });
    } else {
      alert('Cannot sell without holding');
      return;
    }
    
    // Update user portfolio
    set({
      user: {
        ...user,
        portfolio: {
          ...user.portfolio,
          cash: updatedCash,
          trades: [...user.portfolio.trades, newTrade],
          holdings: updatedHoldings
        }
      }
    });
  },
  
  closeTrade: (tradeId, closedPrice) => {
    const { user } = get();
    if (!user) return;
    
    const tradeIndex = user.portfolio.trades.findIndex(t => t.id === tradeId);
    if (tradeIndex === -1) return;
    
    const trade = user.portfolio.trades[tradeIndex];
    const pnl = trade.tradeType === 'BUY' 
      ? (closedPrice - trade.price) * trade.quantity
      : (trade.price - closedPrice) * trade.quantity;
    
    const updatedTrades = [...user.portfolio.trades];
    updatedTrades[tradeIndex] = {
      ...trade,
      status: 'CLOSED',
      closedPrice,
      closedTimestamp: Date.now(),
      pnl
    };
    
    // Update portfolio PnL
    const updatedPnl = user.portfolio.pnl + pnl;
    
    set({
      user: {
        ...user,
        portfolio: {
          ...user.portfolio,
          trades: updatedTrades,
          pnl: updatedPnl
        }
      }
    });
  },
  
  updateTradeStopLoss: (tradeId, stopLoss) => {
    const { user } = get();
    if (!user) return;
    
    const tradeIndex = user.portfolio.trades.findIndex(t => t.id === tradeId);
    if (tradeIndex === -1) return;
    
    const updatedTrades = [...user.portfolio.trades];
    updatedTrades[tradeIndex] = {
      ...updatedTrades[tradeIndex],
      stopLoss
    };
    
    set({
      user: {
        ...user,
        portfolio: {
          ...user.portfolio,
          trades: updatedTrades
        }
      }
    });
  },
  
  updateTradeTarget: (tradeId, target) => {
    const { user } = get();
    if (!user) return;
    
    const tradeIndex = user.portfolio.trades.findIndex(t => t.id === tradeId);
    if (tradeIndex === -1) return;
    
    const updatedTrades = [...user.portfolio.trades];
    updatedTrades[tradeIndex] = {
      ...updatedTrades[tradeIndex],
      target
    };
    
    set({
      user: {
        ...user,
        portfolio: {
          ...user.portfolio,
          trades: updatedTrades
        }
      }
    });
  },
  
  addWatchlist: (name) => {
    const { user } = get();
    if (!user) return;
    
    const newWatchlist: Watchlist = {
      id: generateId(),
      name,
      symbols: []
    };
    
    set({
      user: {
        ...user,
        watchlists: [...user.watchlists, newWatchlist]
      }
    });
  },
  
  removeWatchlist: (id) => {
    const { user } = get();
    if (!user) return;
    
    set({
      user: {
        ...user,
        watchlists: user.watchlists.filter(w => w.id !== id)
      }
    });
  },
  
  addToWatchlist: (watchlistId, symbol) => {
    const { user } = get();
    if (!user) return;
    
    const watchlistIndex = user.watchlists.findIndex(w => w.id === watchlistId);
    if (watchlistIndex === -1) return;
    
    const watchlist = user.watchlists[watchlistIndex];
    if (watchlist.symbols.includes(symbol)) return;
    
    const updatedWatchlists = [...user.watchlists];
    updatedWatchlists[watchlistIndex] = {
      ...watchlist,
      symbols: [...watchlist.symbols, symbol]
    };
    
    set({
      user: {
        ...user,
        watchlists: updatedWatchlists
      }
    });
  },
  
  removeFromWatchlist: (watchlistId, symbol) => {
    const { user } = get();
    if (!user) return;
    
    const watchlistIndex = user.watchlists.findIndex(w => w.id === watchlistId);
    if (watchlistIndex === -1) return;
    
    const watchlist = user.watchlists[watchlistIndex];
    
    const updatedWatchlists = [...user.watchlists];
    updatedWatchlists[watchlistIndex] = {
      ...watchlist,
      symbols: watchlist.symbols.filter(s => s !== symbol)
    };
    
    set({
      user: {
        ...user,
        watchlists: updatedWatchlists
      }
    });
  },
  
  checkTriggers: async () => {
    const { user } = get();
    if (!user) return;
    
    const openTrades = user.portfolio.trades.filter(t => t.status === 'OPEN');
    
    for (const trade of openTrades) {
      let currentPrice = 0;
      
      // Get current price based on trade type
      if (trade.type === 'STOCK') {
        const stock = await fetchStockBySymbol(trade.symbol);
        if (stock) currentPrice = stock.price;
      } else if (trade.type === 'OPTION') {
        const option = await fetchOptionBySymbol(trade.symbol);
        if (option) currentPrice = option.price;
      } else if (trade.type === 'FUTURE') {
        const future = await fetchFutureBySymbol(trade.symbol);
        if (future) currentPrice = future.price;
      }
      
      if (currentPrice === 0) continue;
      
      // Check stop loss
      if (trade.stopLoss !== undefined) {
        if ((trade.tradeType === 'BUY' && currentPrice <= trade.stopLoss) ||
            (trade.tradeType === 'SELL' && currentPrice >= trade.stopLoss)) {
          // Trigger stop loss
          const { closeTrade } = get();
          closeTrade(trade.id, currentPrice);
          continue; // Skip target check if stop loss triggered
        }
      }
      
      // Check target
      if (trade.target !== undefined) {
        if ((trade.tradeType === 'BUY' && currentPrice >= trade.target) ||
            (trade.tradeType === 'SELL' && currentPrice <= trade.target)) {
          // Trigger target
          const { closeTrade } = get();
          closeTrade(trade.id, currentPrice);
        }
      }
    }
    
    // Update holdings with current prices and PnL
    const updatedHoldings: Holding[] = [];
    let totalPnl = 0;
    
    for (const holding of user.portfolio.holdings) {
      let currentPrice = 0;
      
      // Get current price based on holding type
      if (holding.type === 'STOCK') {
        const stock = await fetchStockBySymbol(holding.symbol);
        if (stock) currentPrice = stock.price;
      } else if (holding.type === 'OPTION') {
        const option = await fetchOptionBySymbol(holding.symbol);
        if (option) currentPrice = option.price;
      } else if (holding.type === 'FUTURE') {
        const future = await fetchFutureBySymbol(holding.symbol);
        if (future) currentPrice = future.price;
      }
      
      if (currentPrice === 0) {
        updatedHoldings.push(holding);
        continue;
      }
      
      const pnl = (currentPrice - holding.averagePrice) * holding.quantity;
      totalPnl += pnl;
      
      updatedHoldings.push({
        ...holding,
        currentPrice,
        pnl
      });
    }
    
    // Update user portfolio with updated holdings and PnL
    set({
      user: {
        ...user,
        portfolio: {
          ...user.portfolio,
          holdings: updatedHoldings,
          pnl: totalPnl
        }
      }
    });
  }
}));