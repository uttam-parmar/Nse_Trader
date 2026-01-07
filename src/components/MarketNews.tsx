import React from 'react';
import { ExternalLink, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  timestamp: number;
  relatedSymbols?: string[];
}

interface MarketNewsProps {
  news: NewsItem[];
  isLoading: boolean;
}

const MarketNews: React.FC<MarketNewsProps> = ({ news, isLoading }) => {
  const formatTimeAgo = (timestamp: number): string => {
    const now = Date.now();
    const diffInMinutes = Math.floor((now - timestamp) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} min ago`;
    } else if (diffInMinutes < 24 * 60) {
      return `${Math.floor(diffInMinutes / 60)} hr ago`;
    } else {
      return format(new Date(timestamp), 'dd MMM');
    }
  };
  
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <h2 className="text-lg font-semibold mb-4">Market News</h2>
        <div className="animate-pulse">
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex space-x-4">
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      <h2 className="text-lg font-semibold mb-4">Market News</h2>
      <div className="space-y-4">
        {news.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No news available</p>
        ) : (
          news.map((item) => (
            <div key={item.id} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
              <h3 className="font-medium text-gray-900 mb-1">
                <a 
                  href={item.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-indigo-600 flex items-start"
                >
                  {item.title}
                  <ExternalLink className="h-3.5 w-3.5 ml-1 flex-shrink-0 mt-1" />
                </a>
              </h3>
              <p className="text-sm text-gray-600 mb-2">{item.summary}</p>
              <div className="flex items-center text-xs text-gray-500">
                <span className="font-medium">{item.source}</span>
                <span className="mx-2">•</span>
                <Clock className="h-3 w-3 mr-1" />
                <span>{formatTimeAgo(item.timestamp)}</span>
                
                {item.relatedSymbols && item.relatedSymbols.length > 0 && (
                  <>
                    <span className="mx-2">•</span>
                    <div className="flex space-x-1">
                      {item.relatedSymbols.map((symbol) => (
                        <span 
                          key={symbol} 
                          className="bg-gray-100 px-1.5 py-0.5 rounded"
                        >
                          {symbol}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MarketNews;