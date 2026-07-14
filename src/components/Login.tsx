import React, { useState } from 'react';
import { db } from '../db';
import { isSupabaseConfigured } from '../supabaseClient';
import { Coffee, Eye, EyeOff, Lock, Mail, ShieldAlert } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: any) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isDemo = !isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (isSignUp) {
        const { data, error } = await db.auth.signUp(email, password);
        if (error) throw error;
        setSuccessMsg(
          isDemo
            ? 'Account created! Welcome to the Demo Cashier panel.'
            : 'Registration successful! Check your email for confirmation.'
        );
        if (isDemo && data?.user) {
          // Immediately log in in demo mode
          setTimeout(() => onLoginSuccess(data.user), 1000);
        }
      } else {
        const { data, error } = await db.auth.signIn(email, password);
        if (error) throw error;
        if (data?.user) {
          onLoginSuccess(data.user);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleUseDemoCreds = () => {
    setEmail('admin@coffee.com');
    setPassword('password123');
    setErrorMsg(null);
  };

  return (
    <div className="login-wrapper">
      <div className="card login-card scale-in">
        <div className="login-logo">
          <div className="stat-icon primary">
            <Coffee size={28} />
          </div>
          <h2>Aroma POS</h2>
          <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-muted)' }}>
            Coffee & Bakery POS System
          </span>
        </div>

        {isDemo && (
          <div className="loyalty-info-box" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--warning-color)' }}>
            <div className="flex align-center gap-2" style={{ color: 'var(--primary-color)', marginBottom: '4px', fontWeight: 600 }}>
              <ShieldAlert size={16} />
              <span>Offline Demo Mode Active</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Supabase isn't configured yet. You can sign in using dummy data or click the button below to pre-fill test credentials.
            </p>
            <button
              onClick={handleUseDemoCreds}
              className="btn btn-secondary"
              style={{ width: '100%', padding: '0.35rem 0.5rem', fontSize: '0.75rem', marginTop: '8px' }}
            >
              Fill Demo Credentials
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="input-group">
            <label className="input-label" htmlFor="email">
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={18}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                id="email"
                type="email"
                required
                className="input-field"
                placeholder="cashier@aromacoffee.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '2.5rem', width: '100%' }}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="password">
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={18}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem', width: '100%' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              style={{
                backgroundColor: 'var(--danger-light)',
                color: 'var(--danger-color)',
                padding: '0.75rem',
                borderRadius: 'var(--border-radius-md)',
                fontSize: '0.8rem',
                fontWeight: 500,
                border: '1px solid var(--danger-color)',
              }}
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div
              style={{
                backgroundColor: 'var(--accent-light)',
                color: 'var(--accent-color)',
                padding: '0.75rem',
                borderRadius: 'var(--border-radius-md)',
                fontSize: '0.8rem',
                fontWeight: 500,
                border: '1px solid var(--accent-color)',
              }}
            >
              {successMsg}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
            {loading ? 'Please wait...' : isSignUp ? 'Create Cashier Account' : 'Sign In to Register'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.875rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            {isSignUp ? 'Already have an account?' : "Don't have a cashier account?"}{' '}
          </span>
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary-color)',
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            {isSignUp ? 'Sign In' : 'Register Here'}
          </button>
        </div>
      </div>
    </div>
  );
};
