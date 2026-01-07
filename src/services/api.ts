import { Stock, Index, Option, Future, NewsItem } from '../types';
import { format } from 'date-fns';

// Mock data for development
const mockIndices: Index[] = [
  { symbol: 'NIFTY 50', name: 'Nifty 50', price: 22345.20, change: 123.45, changePercent: 0.56 },
  { symbol: 'BANKNIFTY', name: 'Bank Nifty', price: 48234.15, change: -156.70, changePercent: -0.32 },
  { symbol: 'FINNIFTY', name: 'Fin Nifty', price: 21567.80, change: 87.65, changePercent: 0.41 },
  { symbol: 'NIFTY MIDCAP', name: 'Nifty Midcap 100', price: 45678.90, change: 234.56, changePercent: 0.52 },
  { symbol: 'NIFTY SMALLCAP', name: 'Nifty Smallcap 100', price: 14567.80, change: -78.90, changePercent: -0.54 },
];

const generateMockStocks = (): Stock[] => {
  const stocks: Stock[] = [];
  const symbols = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'HINDUNILVR', 'SBIN', 'BHARTIARTL', 'ITC', 'KOTAKBANK'];
  const names = ['Reliance Industries', 'Tata Consultancy Services', 'HDFC Bank', 'Infosys', 'ICICI Bank', 'Hindustan Unilever', 'State Bank of India', 'Bharti Airtel', 'ITC', 'Kotak Mahindra Bank'];
  
  for (let i = 0; i < symbols.length; i++) {
    const basePrice = Math.random() * 5000 + 500;
    const change = (Math.random() * 100 - 50);
    const changePercent = change / basePrice * 100;
    
    stocks.push({
      symbol: symbols[i],
      name: names[i],
      price: parseFloat(basePrice.toFixed(2)),
      change: parseFloat(change.toFixed(2)),
      changePercent: parseFloat(changePercent.toFixed(2)),
      high: parseFloat((basePrice + Math.random() * 50).toFixed(2)),
      low: parseFloat((basePrice - Math.random() * 50).toFixed(2)),
      open: parseFloat((basePrice - Math.random() * 20).toFixed(2)),
      close: parseFloat((basePrice - change).toFixed(2)),
      volume: Math.floor(Math.random() * 10000000)
    });
  }
  
  return stocks;
};

const generateMockOptions = (): Option[] => {
  const options: Option[] = [];
  const underlyingSymbols = ['NIFTY', 'BANKNIFTY'];
  const strikePrices = [22000, 22100, 22200, 22300, 22400, 22500, 48000, 48100, 48200, 48300, 48400, 48500];
  const optionTypes: ('CE' | 'PE')[] = ['CE', 'PE'];
  const today = new Date();
  const expiryDates = [
    format(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7), 'yyyy-MM-dd'),
    format(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14), 'yyyy-MM-dd'),
    format(new Date(today.getFullYear(), today.getMonth() + 1, 1), 'yyyy-MM-dd')
  ];
  
  for (const symbol of underlyingSymbols) {
    for (const strikePrice of strikePrices) {
      if ((symbol === 'NIFTY' && strikePrice < 30000) || (symbol === 'BANKNIFTY' && strikePrice > 30000)) {
        for (const optionType of optionTypes) {
          for (const expiryDate of expiryDates) {
            const basePrice = Math.random() * 500 + 50;
            const change = (Math.random() * 50 - 25);
            const changePercent = change / basePrice * 100;
            
            options.push({
              symbol: `${symbol}${strikePrice}${optionType}`,
              underlyingSymbol: symbol,
              strikePrice,
              expiryDate,
              optionType,
              price: parseFloat(basePrice.toFixed(2)),
              change: parseFloat(change.toFixed(2)),
              changePercent: parseFloat(changePercent.toFixed(2)),
              openInterest: Math.floor(Math.random() * 1000000),
              volume: Math.floor(Math.random() * 500000)
            });
          }
        }
      }
    }
  }
  
  return options;
};

const generateMockFutures = (): Future[] => {
  const futures: Future[] = [];
  const underlyingSymbols = ['NIFTY', 'BANKNIFTY', 'RELIANCE', 'TCS', 'HDFCBANK'];
  const today = new Date();
  const expiryDates = [
    format(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30), 'yyyy-MM-dd'),
    format(new Date(today.getFullYear(), today.getMonth() + 1, 15), 'yyyy-MM-dd'),
    format(new Date(today.getFullYear(), today.getMonth() + 2, 1), 'yyyy-MM-dd')
  ];
  
  for (const symbol of underlyingSymbols) {
    for (const expiryDate of expiryDates) {
      const basePrice = symbol.includes('NIFTY') ? 
        (symbol === 'NIFTY' ? 22345.20 : 48234.15) : 
        Math.random() * 5000 + 500;
      const change = (Math.random() * 100 - 50);
      const changePercent = change / basePrice * 100;
      
      futures.push({
        symbol: `${symbol}-FUT-${expiryDate}`,
        underlyingSymbol: symbol,
        expiryDate,
        price: parseFloat(basePrice.toFixed(2)),
        change: parseFloat(change.toFixed(2)),
        changePercent: parseFloat(changePercent.toFixed(2)),
        openInterest: Math.floor(Math.random() * 1000000),
        volume: Math.floor(Math.random() * 500000)
      });
    }
  }
  
  return futures;
};

// Generate mock news
const generateMockNews = (): NewsItem[] => {
  const news: NewsItem[] = [
    {
      id: '1',
      title: 'RBI Keeps Repo Rate Unchanged at 6.5%, Maintains Growth Forecast',
      summary: 'The Reserve Bank of India (RBI) kept the repo rate unchanged at 6.5% for the seventh consecutive time, maintaining its stance on withdrawal of accommodation.',
      source: 'Economic Times',
      url: 'https://economictimes.indiatimes.com/news/economy/policy/rbi-keeps-repo-rate-unchanged-at-6-5-maintains-growth-forecast/articleshow/101234567.cms',
      timestamp: Date.now() - 2 * 60 * 60 * 1000,
      relatedSymbols: ['SBIN', 'HDFCBANK', 'ICICIBANK']
    },
    {
      id: '2',
      title: 'Reliance Industries Announces Strategic Partnership with Global Tech Giant',
      summary: 'Reliance Industries has entered into a strategic partnership with a global tech giant to accelerate digital transformation across its businesses.',
      source: 'Business Standard',
      url: 'https://www.business-standard.com/article/companies/reliance-industries-announces-strategic-partnership-with-global-tech-giant-123456789.html',
      timestamp: Date.now() - 5 * 60 * 60 * 1000,
      relatedSymbols: ['RELIANCE']
    },
    {
      id: '3',
      title: 'Nifty Hits All-Time High as FIIs Return to Indian Markets',
      summary: 'The Nifty 50 index touched a new all-time high today as foreign institutional investors (FIIs) showed renewed interest in Indian equities.',
      source: 'Moneycontrol',
      url: 'https://www.moneycontrol.com/news/business/markets/nifty-hits-all-time-high-as-fiis-return-to-indian-markets-10123456.html',
      timestamp: Date.now() - 8 * 60 * 60 * 1000,
      relatedSymbols: ['NIFTY 50']
    },
    {
      id: '4',
      title: 'TCS Q1 Results: Net Profit Rises 10% YoY, Beats Street Estimates',
      summary: 'Tata Consultancy Services (TCS) reported a 10% year-on-year increase in net profit for Q1 FY2025, exceeding analyst expectations.',
      source: 'CNBC-TV18',
      url: 'https://www.cnbctv18.com/earnings/tcs-q1-results-net-profit-rises-10-yoy-beats-street-estimates-12345678.htm',
      timestamp: Date.now() - 1 * 24 * 60 * 60 * 1000,
      relatedSymbols: ['TCS']
    },
    {
      id: '5',
      title: 'Government Announces New PLI Scheme for Semiconductor Manufacturing',
      summary: 'The Indian government has announced a new Production Linked Incentive (PLI) scheme to boost semiconductor manufacturing in the country.',
      source: 'Livemint',
      url: 'https://www.livemint.com/industry/manufacturing/government-announces-new-pli-scheme-for-semiconductor-manufacturing-11234567890.html',
      timestamp: Date.now() - 2 * 24 * 60 * 60 * 1000
    }
  ];
  
  return news;
};

// Mock data
const mockStocks = generateMockStocks();
const mockOptions = generateMockOptions();
const mockFutures = generateMockFutures();
const mockNews = generateMockNews();

// In a real application, these would be API calls to a backend service
export const fetchIndices = async (): Promise<Index[]> => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockIndices);
    }, 500);
  });
};

export const fetchStocks = async (): Promise<Stock[]> => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockStocks);
    }, 500);
  });
};

export const fetchOptions = async (): Promise<Option[]> => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockOptions);
    }, 500);
  });
};

export const fetchFutures = async (): Promise<Future[]> => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockFutures);
    }, 500);
  });
};

export const fetchNews = async (): Promise<NewsItem[]> => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockNews);
    }, 500);
  });
};

export const fetchStockBySymbol = async (symbol: string): Promise<Stock | undefined> => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      const stock = mockStocks.find(s => s.symbol === symbol);
      resolve(stock);
    }, 300);
  });
};

export const fetchOptionBySymbol = async (symbol: string): Promise<Option | undefined> => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      const option = mockOptions.find(o => o.symbol === symbol);
      resolve(option);
    }, 300);
  });
};

export const fetchFutureBySymbol = async (symbol: string): Promise<Future | undefined> => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      const future = mockFutures.find(f => f.symbol === symbol);
      resolve(future);
    }, 300);
  });
};

// In a real application, this would update prices periodically
export const startRealTimeUpdates = (callback: () => void) => {
  const interval = setInterval(() => {
    // Update prices with small random changes
    mockStocks.forEach(stock => {
      const change = (Math.random() * 10 - 5);
      stock.price = parseFloat((stock.price + change).toFixed(2));
      stock.change = parseFloat((stock.change + change).toFixed(2));
      stock.changePercent = parseFloat((stock.change / stock.price * 100).toFixed(2));
    });
    
    mockOptions.forEach(option => {
      const change = (Math.random() * 5 - 2.5);
      option.price = parseFloat((option.price + change).toFixed(2));
      option.change = parseFloat((option.change + change).toFixed(2));
      option.changePercent = parseFloat((option.change / option.price * 100).toFixed(2));
    });
    
    mockFutures.forEach(future => {
      const change = (Math.random() * 10 - 5);
      future.price = parseFloat((future.price + change).toFixed(2));
      future.change = parseFloat((future.change + change).toFixed(2));
      future.changePercent = parseFloat((future.change / future.price * 100).toFixed(2));
    });
    
    mockIndices.forEach(index => {
      const change = (Math.random() * 20 - 10);
      index.price = parseFloat((index.price + change).toFixed(2));
      index.change = parseFloat((index.change + change).toFixed(2));
      index.changePercent = parseFloat((index.change / index.price * 100).toFixed(2));
    });
    
    callback();
  }, 5000); // Update every 5 seconds
  
  return () => clearInterval(interval);
};