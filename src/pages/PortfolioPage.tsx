import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import PortfolioComponent from '../components/PortfolioComponent';
import PortfolioAnalytics from '../components/PortfolioAnalytics';
import TradeHistory from '../components/TradeHistory';
import { useAppStore } from '../store';

const PortfolioPage: React.FC = () => {
  const user = useAppStore(state => state.user);
  
  if (!user) {
    return <div>Loading user data...</div>;
  }
  
  return (
    <div className="container mx-auto px-4 py-6">
      <Tabs defaultValue="summary">
        <TabsList className="mb-4">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="history">Trade History</TabsTrigger>
        </TabsList>
        
        <TabsContent value="summary">
          <PortfolioComponent />
        </TabsContent>
        
        <TabsContent value="analytics">
          <PortfolioAnalytics portfolio={user.portfolio} />
        </TabsContent>
        
        <TabsContent value="history">
          <TradeHistory trades={user.portfolio.trades} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PortfolioPage;