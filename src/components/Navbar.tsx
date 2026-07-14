import React from 'react';
import { Coffee, LayoutDashboard, LogOut, Moon, Sun, ShoppingCart } from 'lucide-react';
import { db } from '../db';

interface NavbarProps {
  activeView: 'pos' | 'dashboard';
  setActiveView: (view: 'pos' | 'dashboard') => void;
  user: any;
  onLogout: () => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  user,
  onLogout,
  darkMode,
  setDarkMode,
}) => {
  const handleLogout = async () => {
    await db.auth.signOut();
    onLogout();
  };

  const toggleTheme = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="nav-logo">
          <div className="stat-icon primary btn-icon" style={{ borderRadius: '8px', width: '32px', height: '32px' }}>
            <Coffee size={18} />
          </div>
          <span>Aroma Cafe</span>
        </div>

        <div className="nav-links">
          <button
            onClick={() => setActiveView('pos')}
            className={`nav-item flex align-center gap-2 ${activeView === 'pos' ? 'active' : ''}`}
            style={{ border: 'none', background: 'none' }}
          >
            <ShoppingCart size={16} />
            <span>POS System</span>
          </button>
          <button
            onClick={() => setActiveView('dashboard')}
            className={`nav-item flex align-center gap-2 ${activeView === 'dashboard' ? 'active' : ''}`}
            style={{ border: 'none', background: 'none' }}
          >
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </button>
        </div>

        <div className="flex align-center gap-4">
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }} className="flex align-center gap-2">
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22c55e' }}></span>
            {user?.email || 'Cashier'}
          </span>

          <button onClick={toggleTheme} className="btn btn-secondary btn-icon" title="Toggle Theme" style={{ border: 'none' }}>
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button onClick={handleLogout} className="btn btn-danger btn-icon" title="Log Out" style={{ border: 'none' }}>
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
};
