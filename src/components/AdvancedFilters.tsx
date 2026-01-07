import React, { useState } from 'react';
import { Filter, X } from 'lucide-react';

interface FilterOption {
  id: string;
  label: string;
  type: 'select' | 'range' | 'checkbox';
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
}

interface AdvancedFiltersProps {
  onApplyFilters: (filters: Record<string, any>) => void;
  instrumentType: 'STOCK' | 'OPTION' | 'FUTURE';
}

const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({ 
  onApplyFilters,
  instrumentType
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  
  // Define filter options based on instrument type
  const getFilterOptions = (): FilterOption[] => {
    const commonFilters: FilterOption[] = [
      {
        id: 'priceRange',
        label: 'Price Range',
        type: 'range',
        min: 0,
        max: 10000,
        step: 100
      },
      {
        id: 'changeType',
        label: 'Change',
        type: 'select',
        options: ['All', 'Gainers', 'Losers']
      }
    ];
    
    if (instrumentType === 'STOCK') {
      return [
        ...commonFilters,
        {
          id: 'sector',
          label: 'Sector',
          type: 'select',
          options: ['All', 'IT', 'Banking', 'Auto', 'Pharma', 'FMCG', 'Energy', 'Metal']
        },
        {
          id: 'marketCap',
          label: 'Market Cap',
          type: 'select',
          options: ['All', 'Large Cap', 'Mid Cap', 'Small Cap']
        },
        {
          id: 'volume',
          label: 'Volume',
          type: 'range',
          min: 0,
          max: 10000000,
          step: 100000
        }
      ];
    } else if (instrumentType === 'OPTION') {
      return [
        ...commonFilters,
        {
          id: 'optionType',
          label: 'Option Type',
          type: 'select',
          options: ['All', 'CE', 'PE']
        },
        {
          id: 'expiryDate',
          label: 'Expiry',
          type: 'select',
          options: ['All', 'Weekly', 'Monthly', 'Quarterly']
        },
        {
          id: 'openInterest',
          label: 'Open Interest',
          type: 'range',
          min: 0,
          max: 1000000,
          step: 10000
        }
      ];
    } else {
      return [
        ...commonFilters,
        {
          id: 'expiryDate',
          label: 'Expiry',
          type: 'select',
          options: ['All', 'Near Month', 'Mid Month', 'Far Month']
        },
        {
          id: 'openInterest',
          label: 'Open Interest',
          type: 'range',
          min: 0,
          max: 1000000,
          step: 10000
        }
      ];
    }
  };
  
  const filterOptions = getFilterOptions();
  
  const handleFilterChange = (id: string, value: any) => {
    setActiveFilters(prev => ({
      ...prev,
      [id]: value
    }));
  };
  
  const handleApplyFilters = () => {
    onApplyFilters(activeFilters);
    setIsOpen(false);
  };
  
  const handleClearFilters = () => {
    setActiveFilters({});
    onApplyFilters({});
    setIsOpen(false);
  };
  
  const getActiveFilterCount = (): number => {
    return Object.keys(activeFilters).filter(key => {
      const value = activeFilters[key];
      if (value === 'All' || value === undefined || value === null) return false;
      if (Array.isArray(value) && value.length === 0) return false;
      if (typeof value === 'object' && Object.keys(value).length === 0) return false;
      return true;
    }).length;
  };
  
  return (
    <div className="mb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <Filter className="h-4 w-4 mr-2" />
        <span>Filters</span>
        {getActiveFilterCount() > 0 && (
          <span className="ml-2 bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full text-xs">
            {getActiveFilterCount()}
          </span>
        )}
      </button>
      
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-semibold">Advanced Filters</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-4 max-h-[70vh] overflow-y-auto">
              <div className="space-y-4">
                {filterOptions.map((filter) => (
                  <div key={filter.id} className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      {filter.label}
                    </label>
                    
                    {filter.type === 'select' && filter.options && (
                      <select
                        value={activeFilters[filter.id] || 'All'}
                        onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                      >
                        {filter.options.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    )}
                    
                    {filter.type === 'range' && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>{filter.min?.toLocaleString()}</span>
                          <span>{filter.max?.toLocaleString()}</span>
                        </div>
                        <input
                          type="range"
                          min={filter.min}
                          max={filter.max}
                          step={filter.step}
                          value={activeFilters[filter.id] || filter.min}
                          onChange={(e) => handleFilterChange(filter.id, parseInt(e.target.value))}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="text-center text-sm">
                          {(activeFilters[filter.id] || filter.min || 0).toLocaleString()}
                        </div>
                      </div>
                    )}
                    
                    {filter.type === 'checkbox' && (
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id={filter.id}
                          checked={!!activeFilters[filter.id]}
                          onChange={(e) => handleFilterChange(filter.id, e.target.checked)}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        <label htmlFor={filter.id} className="ml-2 block text-sm text-gray-900">
                          {filter.label}
                        </label>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="p-4 border-t flex justify-between">
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Clear All
              </button>
              <button
                onClick={handleApplyFilters}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedFilters;