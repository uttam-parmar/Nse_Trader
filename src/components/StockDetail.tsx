import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, X } from 'lucide-react';
import { Stock, Option, Future } from '../types';
import { useAppStore } from '../store';

interface StockDetailProps {
  data: Stock | Option | Future | null;
  type: 'STOCK' | 'OPTION' | 'FUTURE' | null;
  onClose: () => void;
}

const StockDetail: React.FC<StockDetailProps> = ({ data, type, onClose }) => {
  const [quantity, setQuantity] = useState(1);
  const [tradeType, setTradeType] = useState<'BUY' | 'SELL'>('BUY');
  const [stopLoss, setStopLoss] = useState<string>('');
  const [target, setTarget] = useState<string>('');
  
  const addTrade = useAppStore(state => state.addTrade);
  
  if (!data || !type) return null;
  
  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      setQuantity(value);
    }
  };
  
  const handleStopLossChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStopLoss(e.target.value);
  };
  
  const handleTargetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTarget(e.target.value);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!data) return;
    
    const trade = {
      symbol: data.symbol,
      type,
      tradeType,
      quantity,
      price: data.price,
      stopLoss: stopLoss ? parseFloat(stopLoss) : undefined,
      target: target ? parseFloat(target) : undefined
    };
    
    await addTrade(trade);
    
    // Reset form
    setQuantity(1);
    setStopLoss('');
    setTarget('');
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold">{data.symbol}</h2>
          <button 
            className="text-gray-500 hover:text-gray-700"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="p-4">
          <div className="flex justify-between mb-4">
            <div>
              <p className="text-sm text-gray-500">Current Price</p>
              <p className="text-2xl font-bold">{data.price.toFixed(2)}</p>
            </div>
            <div className={`flex items-center ${data.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {data.change >= 0 ? (
                <ArrowUpRight className="h-5 w-5" />
              ) : (
                <ArrowDownRight className="h-5 w-5" />
              )}
              <span className="ml-1 font-medium">
                {Math.abs(data.change).toFixed(2)} ({Math.abs(data.changePercent).toFixed(2)}%)
              </span>
            </div>
          </div>
          
          {type === 'OPTION' && (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500">Strike Price</p>
                <p className="font-medium">{(data as Option).strikePrice}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Option Type</p>
                <p className="font-medium">{(data as Option).optionType}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Expiry Date</p>
                <p className="font-medium">{(data as Option).expiryDate}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Open Interest</p>
                <p className="font-medium">{(data as Option).openInterest.toLocaleString()}</p>
              </div>
            </div>
          )}
          
          {type === 'FUTURE' && (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500">Underlying</p>
                <p className="font-medium">{(data as Future).underlyingSymbol}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Expiry Date</p>
                <p className="font-medium">{(data as Future).expiryDate}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Open Interest</p>
                <p className="font-medium">{(data as Future).openInterest.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Volume</p>
                <p className="font-medium">{(data as Future).volume.toLocaleString()}</p>
              </div>
            </div>
          )}
          
          {type === 'STOCK' && (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500">Open</p>
                <p className="font-medium">{(data as Stock).open.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Close</p>
                <p className="font-medium">{(data as Stock).close.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">High</p>
                <p className="font-medium">{(data as Stock).high.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Low</p>
                <p className="font-medium">{(data as Stock).low.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Volume</p>
                <p className="font-medium">{(data as Stock).volume.toLocaleString()}</p>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <div className="flex space-x-2 mb-2">
                <button
                  type="button"
                  className={`flex-1 py-2 rounded-md ${
                    tradeType === 'BUY' 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-200 text-gray-700'
                  }`}
                  onClick={() => setTradeType('BUY')}
                >
                  BUY
                </button>
                <button
                  type="button"
                  className={`flex-1 py-2 rounded-md ${
                    tradeType === 'SELL' 
                      ? 'bg-red-600 text-white' 
                      : 'bg-gray-200 text-gray-700'
                  }`}
                  onClick={() => setTradeType('SELL')}
                >
                  SELL
                </button>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={handleQuantityChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stop Loss (Optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={stopLoss}
                  onChange={handleStopLossChange}
                  placeholder={tradeType === 'BUY' ? 'Lower than current price' : 'Higher than current price'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target (Optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={target}
                  onChange={handleTargetChange}
                  placeholder={tradeType === 'BUY' ? 'Higher than current price' : 'Lower than current price'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
            
            <div className="border-t pt-4">
              <div className="flex justify-between mb-2">
                <span>Total Amount:</span>
                <span className="font-bold">₹{(data.price * quantity).toFixed(2)}</span>
              </div>
              
              <button
                type="submit"
                className={`w-full py-2 px-4 rounded-md text-white font-medium ${
                  tradeType === 'BUY' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {tradeType} {data.symbol}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StockDetail;