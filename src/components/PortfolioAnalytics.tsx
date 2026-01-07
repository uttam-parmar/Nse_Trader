import React from 'react';
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { Portfolio, Holding } from '../types';
import { TrendingUp, TrendingDown, DollarSign, BarChart2 } from 'lucide-react';

ChartJS.register(
  ArcElement, 
  Tooltip, 
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

interface PortfolioAnalyticsProps {
  portfolio: Portfolio;
}

const PortfolioAnalytics: React.FC<PortfolioAnalyticsProps> = ({ portfolio }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  // Calculate sector allocation (for stocks)
  const getSectorAllocation = () => {
    const sectors: Record<string, number> = {
      'IT': 0,
      'Banking': 0,
      'Auto': 0,
      'Pharma': 0,
      'FMCG': 0,
      'Energy': 0,
      'Others': 0
    };
    
    // In a real app, we would have sector information for each stock
    // For this demo, we'll assign sectors based on stock symbols
    portfolio.holdings.forEach(holding => {
      if (holding.type !== 'STOCK') return;
      
      let sector = 'Others';
      if (holding.symbol.includes('TCS') || holding.symbol.includes('INFY')) {
        sector = 'IT';
      } else if (holding.symbol.includes('HDFC') || holding.symbol.includes('ICICI') || holding.symbol.includes('SBI')) {
        sector = 'Banking';
      } else if (holding.symbol.includes('MARUTI') || holding.symbol.includes('TATA')) {
        sector = 'Auto';
      } else if (holding.symbol.includes('SUN') || holding.symbol.includes('CIPLA')) {
        sector = 'Pharma';
      } else if (holding.symbol.includes('ITC') || holding.symbol.includes('HINDUNILVR')) {
        sector = 'FMCG';
      } else if (holding.symbol.includes('RELIANCE') || holding.symbol.includes('ONGC')) {
        sector = 'Energy';
      }
      
      const value = holding.currentPrice * holding.quantity;
      sectors[sector] += value;
    });
    
    return sectors;
  };
  
  // Calculate instrument type allocation
  const getInstrumentAllocation = () => {
    const types: Record<string, number> = {
      'Stocks': 0,
      'Options': 0,
      'Futures': 0
    };
    
    portfolio.holdings.forEach(holding => {
      const value = holding.currentPrice * holding.quantity;
      
      if (holding.type === 'STOCK') {
        types['Stocks'] += value;
      } else if (holding.type === 'OPTION') {
        types['Options'] += value;
      } else if (holding.type === 'FUTURE') {
        types['Futures'] += value;
      }
    });
    
    return types;
  };
  
  // Calculate top performers and worst performers
  const getPerformers = () => {
    const sortedHoldings = [...portfolio.holdings].sort((a, b) => b.pnl - a.pnl);
    
    return {
      top: sortedHoldings.slice(0, 3),
      worst: sortedHoldings.slice(-3).reverse()
    };
  };
  
  // Calculate monthly P&L
  const getMonthlyPnL = () => {
    // In a real app, we would calculate this from trade history
    // For this demo, we'll generate mock data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const values = [
      Math.random() * 50000 - 25000,
      Math.random() * 50000 - 25000,
      Math.random() * 50000 - 25000,
      Math.random() * 50000 - 25000,
      Math.random() * 50000 - 25000,
      portfolio.pnl
    ];
    
    return { months, values };
  };
  
  const sectorAllocation = getSectorAllocation();
  const instrumentAllocation = getInstrumentAllocation();
  const performers = getPerformers();
  const monthlyPnL = getMonthlyPnL();
  
  const sectorData = {
    labels: Object.keys(sectorAllocation),
    datasets: [
      {
        data: Object.values(sectorAllocation),
        backgroundColor: [
          '#4F46E5', // Indigo
          '#0EA5E9', // Sky
          '#10B981', // Emerald
          '#F59E0B', // Amber
          '#EF4444', // Red
          '#8B5CF6', // Violet
          '#6B7280'  // Gray
        ],
        borderWidth: 1
      }
    ]
  };
  
  const instrumentData = {
    labels: Object.keys(instrumentAllocation),
    datasets: [
      {
        data: Object.values(instrumentAllocation),
        backgroundColor: [
          '#4F46E5', // Indigo
          '#10B981', // Emerald
          '#F59E0B'  // Amber
        ],
        borderWidth: 1
      }
    ]
  };
  
  const monthlyPnLData = {
    labels: monthlyPnL.months,
    datasets: [
      {
        label: 'Monthly P&L',
        data: monthlyPnL.values,
        backgroundColor: monthlyPnL.values.map(value => 
          value >= 0 ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.7)'
        ),
        borderColor: monthlyPnL.values.map(value => 
          value >= 0 ? 'rgb(16, 185, 129)' : 'rgb(239, 68, 68)'
        ),
        borderWidth: 1
      }
    ]
  };
  
  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          boxWidth: 12,
          font: {
            size: 10
          }
        }
      }
    }
  };
  
  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="text-lg font-semibold mb-4">Portfolio Analytics</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-md font-medium mb-3 flex items-center">
              <BarChart2 className="h-4 w-4 mr-1 text-indigo-600" />
              Sector Allocation
            </h3>
            <div className="h-64">
              <Pie data={sectorData} options={pieOptions} />
            </div>
          </div>
          
          <div>
            <h3 className="text-md font-medium mb-3 flex items-center">
              <DollarSign className="h-4 w-4 mr-1 text-indigo-600" />
              Instrument Allocation
            </h3>
            <div className="h-64">
              <Pie data={instrumentData} options={pieOptions} />
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="text-md font-medium mb-3 flex items-center">
          <BarChart2 className="h-4 w-4 mr-1 text-indigo-600" />
          Monthly Performance
        </h3>
        <div className="h-64">
          <Bar data={monthlyPnLData} options={barOptions} />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-4">
          <h3 className="text-md font-medium mb-3 flex items-center">
            <TrendingUp className="h-4 w-4 mr-1 text-green-600" />
            Top Performers
          </h3>
          
          {performers.top.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No holdings yet</p>
          ) : (
            <div className="space-y-3">
              {performers.top.map((holding) => (
                <div key={`${holding.symbol}-${holding.type}`} className="flex justify-between items-center p-2 border-b last:border-0">
                  <div>
                    <p className="font-medium">{holding.symbol}</p>
                    <p className="text-xs text-gray-500">{holding.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-green-600 font-medium">{formatCurrency(holding.pnl)}</p>
                    <p className="text-xs text-gray-500">{holding.quantity} x ₹{holding.currentPrice.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-4">
          <h3 className="text-md font-medium mb-3 flex items-center">
            <TrendingDown className="h-4 w-4 mr-1 text-red-600" />
            Worst Performers
          </h3>
          
          {performers.worst.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No holdings yet</p>
          ) : (
            <div className="space-y-3">
              {performers.worst.map((holding) => (
                <div key={`${holding.symbol}-${holding.type}`} className="flex justify-between items-center p-2 border-b last:border-0">
                  <div>
                    <p className="font-medium">{holding.symbol}</p>
                    <p className="text-xs text-gray-500">{holding.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-red-600 font-medium">{formatCurrency(holding.pnl)}</p>
                    <p className="text-xs text-gray-500">{holding.quantity} x ₹{holding.currentPrice.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PortfolioAnalytics;