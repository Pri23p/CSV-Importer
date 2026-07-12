'use client';

import { useState, useEffect } from 'react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem('groweasy_crm_token');
    if (token) {
      window.location.href = '/';
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        let errorMsg = 'Invalid credentials.';
        try {
          const errorData = await response.json();
          errorMsg = errorData.error || errorMsg;
        } catch {
          errorMsg = `Server Error: ${response.statusText || 'Internal Server Error'} (${response.status})`;
        }
        throw new Error(errorMsg);
      }

      const data = await response.json();
      if (data.success && data.token) {
        localStorage.setItem('groweasy_crm_token', data.token);
        localStorage.setItem('groweasy_crm_user', JSON.stringify(data.user));
        
        // Redirect to main panel
        window.location.href = '/';
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Server connection error.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      style={{ 
        width: '100vw', 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'var(--bg-main)',
        backgroundImage: 'radial-gradient(at 0% 0%, rgba(255, 124, 92, 0.08) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(6, 182, 212, 0.08) 0px, transparent 50%)'
      }}
    >
      <div 
        className="glass-container" 
        style={{ 
          width: '100%', 
          maxWidth: '420px', 
          padding: '40px',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        {/* Logo Section */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '32px' }}>
          <div className="logo-icon" style={{ width: '38px', height: '38px', fontSize: '1.4rem' }}>GE</div>
          <span className="logo-text" style={{ fontSize: '1.6rem', color: 'var(--text-main)' }}>GrowEasy CRM</span>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.3rem', color: 'var(--text-main)', marginBottom: '6px' }}>Welcome Back</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Enter your admin credentials to access the lead center</p>
        </div>

        {/* Error message banner */}
        {errorMsg && (
          <div 
            style={{ 
              backgroundColor: 'var(--error-light)', 
              border: '1px solid var(--error-color)',
              color: 'var(--error-color)',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '0.85rem',
              textAlign: 'center'
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label htmlFor="email" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-light)' }}>Email Address</label>
            <input 
              id="email"
              type="email" 
              placeholder="admin@groweasy.ai"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-input)',
                color: 'var(--text-main)',
                fontSize: '0.9rem',
                outline: 'none'
              }}
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label htmlFor="password" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-light)' }}>Password</label>
            <input 
              id="password"
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-input)',
                color: 'var(--text-main)',
                fontSize: '0.9rem',
                outline: 'none'
              }}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '8px', padding: '12px 20px' }}
            disabled={isLoading}
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-light)', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
          <strong>Default Login:</strong> admin@groweasy.ai / password123
        </div>
      </div>
    </div>
  );
}
