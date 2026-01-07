import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Search, Eye, EyeOff } from 'lucide-react';
import { Stock, Option, Future } from '../types';
import { useAppStore } from '../store';

interface StockListProps {
  stocks: Stock[];
  options: Option[];
  futures: Future[];
  isLoading: boolean;
  type: 'STOCK' | 'OPTION' | 'FUTURE';
  onSelect: (symbol: string, type: 'STOCK' | 'OPTION' | 'FUTURE') => void;
}

const StockList: React.FC<StockListProps> = ({ 
  stocks, 
  options, 
  futures, 
  isLoading, 
  type, 
  onSelect 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const user = useAppStore(state => state.user);
  const addToWatchlist = useAppStore(state => state.addToWatchlist);
  const removeFromWatchlist = useAppStore(state => state.removeFromWatchlist);
  
  const defaultWatchlistId = user?.watchlists[0]?.id;
  const watchlistSymbols = user?.watchlists[0]?.symbols || [];
  
  let data: any[] = [];
  if (type === 'STOCK') data = stocks;
  else if (type === 'OPTION') data = options;
  else if (type === 'FUTURE') data = futures;
  
  const filteredData = data.filter(item => 
    item.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  const handleWatchlistToggle = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!defaultWatchlistId) return;
    
    if (watchlistSymbols.includes(symbol)) {
      removeFromWatchlist(defaultWatchlistId, symbol);
    } else {
      addToWatchlist(defaultWatchlistId, symbol);
    }
  };
  
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="mb-4 relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Symbol
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Change
              </th>
              {type === 'OPTION' && (
                <>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Strike
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Expiry
                  </th>
                </>
              )}
              {type === 'FUTURE' && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Expiry
                </th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Watch
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                  No results found
                </td>
              </tr>
            ) : (
              filteredData.map((item) => (
                <tr 
                  key={item.symbol} 
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => onSelect(item.symbol, type)}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{item.symbol}</div>
                    {item.name && <div className="text-xs text-gray-500">{item.name}</div>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{item.price.toFixed(2)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`flex items-center text-sm ${item.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {item.change >= 0 ? (
                        <ArrowUpRight className="h-4 w-4 mr-1" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4 mr-1" />
                      )}
                      <span>
                        {Math.abs(item.change).toFixed(2)} ({Math.abs(item.changePercent).toFixed(2)}%)
                      </span>
                    </div>
                  </td>
                  {type === 'OPTION' && (
                    <>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(item as Option).strikePrice}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(item as Option).expiryDate}
                      </td>
                    </>
                  )}
                  {type === 'FUTURE' && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {(item as Future).expiryDate}
                    </td>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button 
                      className="text-indigo-600 hover:text-indigo-900"
                      onClick={(e) => handleWatchlistToggle(item.symbol, e)}
                    >
                      {watchlistSymbols.includes(item.symbol) ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StockList;