import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '../store';
import { Stock, Option, Future } from '../types';

interface WatchlistComponentProps {
  stocks: Stock[];
  options: Option[];
  futures: Future[];
  onSelect: (symbol: string, type: 'STOCK' | 'OPTION' | 'FUTURE') => void;
}

const WatchlistComponent: React.FC<WatchlistComponentProps> = ({ 
  stocks, 
  options, 
  futures,
  onSelect
}) => {
  const [newWatchlistName, setNewWatchlistName] = useState('');
  const [activeWatchlistId, setActiveWatchlistId] = useState<string | null>(null);
  
  const user = useAppStore(state => state.user);
  const addWatchlist = useAppStore(state => state.addWatchlist);
  const removeWatchlist = useAppStore(state => state.removeWatchlist);
  const removeFromWatchlist = useAppStore(state => state.removeFromWatchlist);
  
  const watchlists = user?.watchlists || [];
  
  // Set active watchlist to first one if not set
  React.useEffect(() => {
    if (watchlists.length > 0 && !activeWatchlistId) {
      setActiveWatchlistId(watchlists[0].id);
    }
  }, [watchlists, activeWatchlistId]);
  
  const activeWatchlist = watchlists.find(w => w.id === activeWatchlistId);
  
  const handleAddWatchlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (newWatchlistName.trim()) {
      addWatchlist(newWatchlistName.trim());
      setNewWatchlistName('');
    }
  };
  
  const handleRemoveWatchlist = (id: string) => {
    if (confirm('Are you sure you want to delete this watchlist?')) {
      removeWatchlist(id);
      if (id === activeWatchlistId) {
        setActiveWatchlistId(watchlists.length > 1 ? watchlists[0].id : null);
      }
    }
  };
  
  const handleRemoveSymbol = (symbol: string) => {
    if (activeWatchlistId) {
      removeFromWatchlist(activeWatchlistId, symbol);
    }
  };
  
  const getSymbolData = (symbol: string) => {
    const stock = stocks.find(s => s.symbol === symbol);
    if (stock) return { data: stock, type: 'STOCK' as const };
    
    const option = options.find(o => o.symbol === symbol);
    if (option) return { data: option, type: 'OPTION' as const };
    
    const future = futures.find(f => f.symbol === symbol);
    if (future) return { data: future, type: 'FUTURE' as const };
    
    return null;
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
        <h2 className="text-lg font-semibold mb-2 md:mb-0">Watchlists</h2>
        
        <form onSubmit={handleAddWatchlist} className="flex">
          <input
            type="text"
            value={newWatchlistName}
            onChange={(e) => setNewWatchlistName(e.target.value)}
            placeholder="New watchlist name"
            className="px-3 py-1 border border-gray-300 rounded-l-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white px-3 py-1 rounded-r-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>
      </div>
      
      {watchlists.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>No watchlists yet. Create one to get started.</p>
        </div>
      ) : (
        <>
          <div className="flex space-x-2 overflow-x-auto pb-2 mb-4">
            {watchlists.map((watchlist) => (
              <div 
                key={watchlist.id}
                className={`flex items-center px-3 py-1 rounded-full text-sm cursor-pointer ${
                  activeWatchlistId === watchlist.id
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
                onClick={() => setActiveWatchlistId(watchlist.id)}
              >
                <span>{watchlist.name}</span>
                {watchlists.length > 1 && (
                  <button
                    className="ml-2 text-gray-500 hover:text-red-500"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveWatchlist(watchlist.id);
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
          
          {activeWatchlist && (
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {activeWatchlist.symbols.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                        No symbols in this watchlist
                      </td>
                    </tr>
                  ) : (
                    activeWatchlist.symbols.map((symbol) => {
                      const symbolData = getSymbolData(symbol);
                      if (!symbolData) return null;
                      
                      const { data, type } = symbolData;
                      
                      return (
                        <tr 
                          key={symbol}
                          className="hover:bg-gray-50 cursor-pointer"
                          onClick={() => onSelect(symbol, type)}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{symbol}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{data.price.toFixed(2)}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className={`flex items-center text-sm ${data.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {data.change >= 0 ? (
                                <ArrowUpRight className="h-4 w-4 mr-1" />
                              ) : (
                                <ArrowDownRight className="h-4 w-4 mr-1" />
                              )}
                              <span>
                                {Math.abs(data.change).toFixed(2)} ({Math.abs(data.changePercent).toFixed(2)}%)
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {type}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <button 
                              className="text-red-600 hover:text-red-900"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveSymbol(symbol);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default WatchlistComponent;