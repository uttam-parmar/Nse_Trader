import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartOptions
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { format } from 'date-fns';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PriceChartProps {
  symbol: string;
  type: 'STOCK' | 'OPTION' | 'FUTURE';
  currentPrice: number;
  change: number;
  changePercent: number;
}

interface ChartData {
  timestamp: number;
  price: number;
}

const PriceChart: React.FC<PriceChartProps> = ({ 
  symbol, 
  type, 
  currentPrice, 
  change, 
  changePercent 
}) => {
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '3M' | '1Y'>('1D');
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const fetchChartData = async () => {
      setIsLoading(true);
      
      // In a real app, we would fetch historical data from an API
      // For this demo, we'll generate mock data
      const now = new Date();
      const data: ChartData[] = [];
      
      let startDate: Date;
      let interval: number;
      let dataPoints: number;
      
      switch (timeframe) {
        case '1D':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 15); // 9:15 AM
          interval = 5 * 60 * 1000; // 5 minutes in milliseconds
          dataPoints = 75; // 6.25 hours / 5 minutes
          break;
        case '1W':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
          interval = 24 * 60 * 60 * 1000 / 4; // 6 hours in milliseconds
          dataPoints = 28; // 7 days * 4 points per day
          break;
        case '1M':
          startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          interval = 24 * 60 * 60 * 1000; // 1 day in milliseconds
          dataPoints = 30; // ~30 days
          break;
        case '3M':
          startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
          interval = 24 * 60 * 60 * 1000 * 3; // 3 days in milliseconds
          dataPoints = 30; // ~90 days / 3
          break;
        case '1Y':
          startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
          interval = 24 * 60 * 60 * 1000 * 7; // 1 week in milliseconds
          dataPoints = 52; // ~52 weeks
          break;
        default:
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 15);
          interval = 5 * 60 * 1000;
          dataPoints = 75;
      }
      
      // Generate random price data with a trend based on current price and change
      let price = currentPrice - change;
      const trend = change / dataPoints;
      const volatility = Math.abs(change) / 10;
      
      for (let i = 0; i < dataPoints; i++) {
        const timestamp = startDate.getTime() + i * interval;
        
        // Add some randomness to the price, but maintain the overall trend
        const randomFactor = (Math.random() - 0.5) * volatility;
        price += trend + randomFactor;
        
        data.push({
          timestamp,
          price: parseFloat(price.toFixed(2))
        });
      }
      
      // Ensure the last point matches the current price
      if (data.length > 0) {
        data[data.length - 1].price = currentPrice;
      }
      
      setChartData(data);
      setIsLoading(false);
    };
    
    fetchChartData();
  }, [timeframe, symbol, currentPrice, change]);
  
  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    
    switch (timeframe) {
      case '1D':
        return format(date, 'HH:mm');
      case '1W':
        return format(date, 'EEE');
      case '1M':
        return format(date, 'dd MMM');
      case '3M':
      case '1Y':
        return format(date, 'dd MMM');
      default:
        return format(date, 'HH:mm');
    }
  };
  
  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        callbacks: {
          label: (context) => `Price: ₹${context.parsed.y.toFixed(2)}`
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 8
        }
      },
      y: {
        position: 'right',
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      }
    },
    elements: {
      point: {
        radius: 0,
        hoverRadius: 5
      },
      line: {
        tension: 0.2
      }
    },
    interaction: {
      mode: 'index',
      intersect: false
    }
  };
  
  const data = {
    labels: chartData.map(d => formatTime(d.timestamp)),
    datasets: [
      {
        label: symbol,
        data: chartData.map(d => d.price),
        borderColor: change >= 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)',
        backgroundColor: change >= 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
        fill: true,
        borderWidth: 2
      }
    ]
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-lg font-semibold">{symbol}</h2>
          <div className="flex items-center mt-1">
            <span className="text-2xl font-bold mr-2">₹{currentPrice.toFixed(2)}</span>
            <div className={`flex items-center ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? (
                <ArrowUpRight className="h-5 w-5" />
              ) : (
                <ArrowDownRight className="h-5 w-5" />
              )}
              <span className="ml-1 font-medium">
                {Math.abs(change).toFixed(2)} ({Math.abs(changePercent).toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {(['1D', '1W', '1M', '3M', '1Y'] as const).map((tf) => (
            <button
              key={tf}
              className={`px-2 py-1 text-xs font-medium rounded-md ${
                timeframe === tf 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
              onClick={() => setTimeframe(tf)}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
      
      <div className="h-64">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <Line options={chartOptions} data={data} />
        )}
      </div>
    </div>
  );
};

export default PriceChart;