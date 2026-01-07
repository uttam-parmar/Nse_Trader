import React, { useState, useEffect } from 'react';
import WatchlistComponent from '../components/WatchlistComponent';
import StockDetail from '../components/StockDetail';
import PriceChart from '../components/PriceChart';
import { useAppStore } from '../store';
import { fetchStocks, fetchOptions, fetchFutures } from '../services/api';
import { Stock, Option, Future } from '../types';

const WatchlistPage: React.FC = () => {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [selectedOption, setSelectedOption] = useState<Option | null>(null);
  const [selectedFuture, setSelectedFuture] = useState<Future | null>(null);
  const [selectedType, setSelectedType] = useState<'STOCK' | 'OPTION' | 'FUTURE' | null>(null);
  
  const {
    stocks,
    options,
    futures,
    isLoading,
    setStocks,
    setOptions,
    setFutures,
    setIsLoading
  } = useAppStore();
  
  useEffect(() => {
    const loadData = async () => {
      if (stocks.length === 0 || options.length === 0 || futures.length === 0) {
        setIsLoading(true);
        try {
          const [stocksData, optionsData, futuresData] = await Promise.all([
            fetchStocks(),
            fetchOptions(),
            fetchFutures()
          ]);
          
          setStocks(stocksData);
          setOptions(optionsData);
          setFutures(futuresData);
        } catch (error) {
          console.error('Error loading market data:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };
    
    loadData();
  }, []);
  
  const handleSelectSymbol = (symbol: string, type: 'STOCK' | 'OPTION' | 'FUTURE') => {
    if (type === 'STOCK') {
      const stock = stocks.find(s => s.symbol === symbol) || null;
      setSelectedStock(stock);
      setSelectedOption(null);
      setSelectedFuture(null);
      setSelectedType('STOCK');
    } else if (type === 'OPTION') {
      const option = options.find(o => o.symbol === symbol) || null;
      setSelectedStock(null);
      setSelectedOption(option);
      setSelectedFuture(null);
      setSelectedType('OPTION');
    } else if (type === 'FUTURE') {
      const future = futures.find(f => f.symbol === symbol) || null;
      setSelectedStock(null);
      setSelectedOption(null);
      setSelectedFuture(future);
      setSelectedType('FUTURE');
    }
  };
  
  const handleCloseDetail = () => {
    setSelectedStock(null);
    setSelectedOption(null);
    setSelectedFuture(null);
    setSelectedType(null);
  };
  
  return (
    <div className="container mx-auto px-4 py-6">
      {(selectedStock || selectedOption || selectedFuture) && selectedType && (
        <div className="mb-6">
          <PriceChart 
            symbol={selectedStock?.symbol || selectedOption?.symbol || selectedFuture?.symbol || ''}
            type={selectedType}
            currentPrice={selectedStock?.price || selectedOption?.price || selectedFuture?.price || 0}
            change={selectedStock?.change || selectedOption?.change || selectedFuture?.change || 0}
            changePercent={selectedStock?.changePercent || selectedOption?.changePercent || selectedFuture?.changePercent || 0}
          />
        </div>
      )}
      
      <WatchlistComponent 
        stocks={stocks}
        options={options}
        futures={futures}
        onSelect={handleSelectSymbol}
      />
      
      {selectedType === 'STOCK' && selectedStock && (
        <StockDetail 
          data={selectedStock} 
          type="STOCK" 
          onClose={handleCloseDetail} 
        />
      )}
      
      {selectedType === 'OPTION' && selectedOption && (
        <StockDetail 
          data={selectedOption} 
          type="OPTION" 
          onClose={handleCloseDetail} 
        />
      )}
      
      {selectedType === 'FUTURE' && selectedFuture && (
        <StockDetail 
          data={selectedFuture} 
          type="FUTURE" 
          onClose={handleCloseDetail} 
        />
      )}
    </div>
  );
};

export default WatchlistPage;