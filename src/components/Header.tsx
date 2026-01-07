import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TrendingUp, BarChart2, BookOpen, User, Menu, X } from 'lucide-react';
import { useAppStore } from '../store';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const location = useLocation();
  const user = useAppStore(state => state.user);
  
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  return (
    <header className="bg-indigo-700 text-white shadow-md">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 mr-2" />
            <h1 className="text-xl font-bold">Tradex</h1>
          </div>
          
          {user && (
            <div className="hidden md:flex items-center space-x-4">
              <div className="bg-indigo-800 px-4 py-2 rounded-md">
                <span className="text-xs text-indigo-200">Available Balance</span>
                <p className="font-semibold">{formatCurrency(user.portfolio.cash)}</p>
              </div>
              <div className="bg-indigo-800 px-4 py-2 rounded-md">
                <span className="text-xs text-indigo-200">P&L</span>
                <p className={`font-semibold ${user.portfolio.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {formatCurrency(user.portfolio.pnl)}
                </p>
              </div>
            </div>
          )}
          
          <div className="hidden md:flex space-x-1">
            <NavLink to="/" active={location.pathname === '/'}>
              <BarChart2 className="h-4 w-4 mr-1" />
              Market
            </NavLink>
            <NavLink to="/watchlist" active={location.pathname === '/watchlist'}>
              <BookOpen className="h-4 w-4 mr-1" />
              Watchlist
            </NavLink>
            <NavLink to="/portfolio" active={location.pathname === '/portfolio'}>
              <User className="h-4 w-4 mr-1" />
              Portfolio
            </NavLink>
          </div>
          
          <button 
            className="md:hidden text-white focus:outline-none" 
            onClick={toggleMenu}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        
        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-2">
            <div className="flex flex-col space-y-2">
              <MobileNavLink to="/" onClick={() => setIsMenuOpen(false)}>
                <BarChart2 className="h-5 w-5 mr-2" />
                Market
              </MobileNavLink>
              <MobileNavLink to="/watchlist" onClick={() => setIsMenuOpen(false)}>
                <BookOpen className="h-5 w-5 mr-2" />
                Watchlist
              </MobileNavLink>
              <MobileNavLink to="/portfolio" onClick={() => setIsMenuOpen(false)}>
                <User className="h-5 w-5 mr-2" />
                Portfolio
              </MobileNavLink>
            </div>
            
            {user && (
              <div className="mt-4 flex justify-between">
                <div className="bg-indigo-800 px-4 py-2 rounded-md">
                  <span className="text-xs text-indigo-200">Balance</span>
                  <p className="font-semibold">{formatCurrency(user.portfolio.cash)}</p>
                </div>
                <div className="bg-indigo-800 px-4 py-2 rounded-md">
                  <span className="text-xs text-indigo-200">P&L</span>
                  <p className={`font-semibold ${user.portfolio.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {formatCurrency(user.portfolio.pnl)}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

interface NavLinkProps {
  to: string;
  active: boolean;
  children: React.ReactNode;
}

const NavLink: React.FC<NavLinkProps> = ({ to, active, children }) => {
  return (
    <Link
      to={to}
      className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
        active 
          ? 'bg-indigo-800 text-white' 
          : 'text-indigo-100 hover:bg-indigo-600'
      }`}
    >
      {children}
    </Link>
  );
};

interface MobileNavLinkProps {
  to: string;
  onClick: () => void;
  children: React.ReactNode;
}

const MobileNavLink: React.FC<MobileNavLinkProps> = ({ to, onClick, children }) => {
  return (
    <Link
      to={to}
      className="flex items-center px-3 py-2 rounded-md text-indigo-100 hover:bg-indigo-600"
      onClick={onClick}
    >
      {children}
    </Link>
  );
};

export default Header;