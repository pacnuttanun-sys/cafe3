import { useState, useEffect } from 'react';
import { db } from './db';
import { Navbar } from './components/Navbar';
import { POS } from './components/POS';
import { Dashboard } from './components/Dashboard';
import { Login } from './components/Login';

function App() {
  const [activeView, setActiveView] = useState<'pos' | 'dashboard'>('pos');
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Initialize Theme preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
      setDarkMode(true);
      document.body.classList.add('dark');
    } else {
      setDarkMode(false);
      document.body.classList.remove('dark');
    }
  }, []);

  // Check auth on mount
  useEffect(() => {
    const checkUser = async () => {
      try {
        const currentUser = await db.auth.getCurrentUser();
        setUser(currentUser);
      } catch (err) {
        console.error('Error checking authentication status:', err);
      } finally {
        setLoading(false);
      }
    };
    checkUser();
  }, []);

  const handleLoginSuccess = (loggedInUser: any) => {
    setUser(loggedInUser);
    setActiveView('pos');
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-secondary)',
        fontFamily: 'sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--border-color)',
            borderTopColor: 'var(--primary-color)',
            borderRadius: '50%',
            animation: 'pulse 1s infinite linear',
            margin: '0 auto 1rem'
          }}></div>
          <h3>Loading Aroma Cafe POS...</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell flex flex-col" style={{ minHeight: '100vh' }}>
      {user ? (
        <>
          <Navbar
            activeView={activeView}
            setActiveView={setActiveView}
            user={user}
            onLogout={handleLogout}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
          />
          <main style={{ flex: 1 }}>
            {activeView === 'pos' ? (
              <POS />
            ) : (
              <Dashboard />
            )}
          </main>
        </>
      ) : (
        <Login onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
}

export default App;
