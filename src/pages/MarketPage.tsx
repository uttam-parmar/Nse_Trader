import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import MarketOverview from '../components/MarketOverview';
import StockList from '../components/StockList';
import StockDetail from '../components/StockDetail';
import PriceChart from '../components/PriceChart';
import MarketNews from '../components/MarketNews';
import AdvancedFilters from '../components/AdvancedFilters';
import { useAppStore } from '../store';
import { fetchIndices, fetchStocks, fetchOptions, fetchFutures, fetchNews, startRealTimeUpdates } from '../services/api';
import { Stock, Option, Future, NewsItem } from '../types';

const MarketPage: React.FC = () => {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [selectedOption, setSelectedOption] = useState<Option | null>(null);
  const [selectedFuture, setSelectedFuture] = useState<Future | null>(null);
  const [selectedType, setSelectedType] = useState<'STOCK' | 'OPTION' | 'FUTURE' | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [filters, setFilters] = useState<Record<string, any>>({});
  
  const {
    stocks,
    options,
    futures,
    indices,
    isLoading,
    setStocks,
    setOptions,
    setFutures,
    setIndices,
    setIsLoading,
    checkTriggers
  } = useAppStore();
  
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [indicesData, stocksData, optionsData, futuresData, newsData] = await Promise.all([
          fetchIndices(),
          fetchStocks(),
          fetchOptions(),
          fetchFutures(),
          fetchNews()
        ]);
        
        setIndices(indicesData);
        setStocks(stocksData);
        setOptions(optionsData);
        setFutures(futuresData);
        setNews(newsData);
      } catch (error) {
        console.error('Error loading market data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
    
    // Start real-time updates
    const stopUpdates = startRealTimeUpdates(() => {
      // This callback will be called whenever prices are updated
      checkTriggers();
    });
    
    return () => {
      stopUpdates();
    };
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
  
  const handleApplyFilters = (newFilters: Record<string, any>) => {
    setFilters(newFilters);
  };
  
  // Apply filters to the data
  const getFilteredData = (type: 'STOCK' | 'OPTION' | 'FUTURE') => {
    let data: any[] = [];
    
    if (type === 'STOCK') data = [...stocks];
    else if (type === 'OPTION') data = [...options];
    else if (type === 'FUTURE') data = [...futures];
    
    // Apply filters
    if (Object.keys(filters).length > 0) {
      return data.filter(item => {
        // Price range filter
        if (filters.priceRange && item.price < filters.priceRange) {
          return false;
        }
        
        // Change type filter
        if (filters.changeType === 'Gainers' && item.change <= 0) {
          return false;
        }
        if (filters.changeType === 'Losers' && item.change >= 0) {
          return false;
        }
        
        // Option type filter
        if (type === 'OPTION' && filters.optionType && filters.optionType !== 'All') {
          if ((item as Option).optionType !== filters.optionType) {
            return false;
          }
        }
        
        // Open interest filter
        if ((type === 'OPTION' || type === 'FUTURE') && 
            filters.openInterest && 
            (item as Option | Future).openInterest < filters.openInterest) {
          return false;
        }
        
        return true;
      });
    }
    
    return data;
  };
  
  const filteredStocks = getFilteredData('STOCK');
  const filteredOptions = getFilteredData('OPTION');
  const filteredFutures = getFilteredData('FUTURE');
  
  return (
    <div className="container mx-auto px-4 py-6">
      <MarketOverview indices={indices} isLoading={isLoading} />
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-8">
          {(selectedStock || selectedOption || selectedFuture) && selectedType && (
            <PriceChart 
              symbol={selectedStock?.symbol || selectedOption?.symbol || selectedFuture?.symbol || ''}
              type={selectedType}
              currentPrice={selectedStock?.price || selectedOption?.price || selectedFuture?.price || 0}
              change={selectedStock?.change || selectedOption?.change || selectedFuture?.change || 0}
              changePercent={selectedStock?.changePercent || selectedOption?.changePercent || selectedFuture?.changePercent || 0}
            />
          )}
        </div>
      </div>
      
      <Tabs defaultValue="stocks">
        <div className="flex justify-between items-center mb-4">
          <TabsList>
            <TabsTrigger value="stocks">Stocks</TabsTrigger>
            <TabsTrigger value="options">Options</TabsTrigger>
            <TabsTrigger value="futures">Futures</TabsTrigger>
          </TabsList>
          
          <TabsContent value="stocks" className="m-0">
            <AdvancedFilters onApplyFilters={handleApplyFilters} instrumentType="STOCK" />
          </TabsContent>
          
          <TabsContent value="options" className="m-0">
            <AdvancedFilters onApplyFilters={handleApplyFilters} instrumentType="OPTION" />
          </TabsContent>
          
          <TabsContent value="futures" className="m-0">
            <AdvancedFilters onApplyFilters={handleApplyFilters} instrumentType="FUTURE" />
          </TabsContent>
        </div>
        
        <TabsContent value="stocks">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <StockList 
                stocks={filteredStocks} 
                options={[]} 
                futures={[]} 
                isLoading={isLoading} 
                type="STOCK" 
                onSelect={handleSelectSymbol} 
              />
            </div>
            <div className="lg:col-span-4 lg:hidden xl:block">
              <MarketNews news={news} isLoading={isLoading} />
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="options">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <StockList 
                stocks={[]} 
                options={filteredOptions} 
                futures={[]} 
                isLoading={isLoading} 
                type="OPTION" 
                onSelect={handleSelectSymbol} 
              />
            </div>
            <div className="lg:col-span-4 lg:hidden xl:block">
              <MarketNews news={news} isLoading={isLoading} />
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="futures">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <StockList 
                stocks={[]} 
                options={[]} 
                futures={filteredFutures} 
                isLoading={isLoading} 
                type="FUTURE" 
                onSelect={handleSelectSymbol} 
              />
            </div>
            <div className="lg:col-span-4 lg:hidden xl:block">
              <MarketNews news={news} isLoading={isLoading} />
            </div>
          </div>
        </TabsContent>
      </Tabs>
      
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

export default MarketPage;