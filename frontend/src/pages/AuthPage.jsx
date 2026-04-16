import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser, loginUser } from '../api';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  function validate() {
    if (!isLogin && (!name.trim() || name.trim().length < 2)) {
      return 'Name must be at least 2 characters';
    }
    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      return 'Please enter a valid email address';
    }
    if (!password || password.length < 6) {
      return 'Password must be at least 6 characters';
    }
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      let data;
      if (isLogin) {
        data = await loginUser(email.trim(), password);
      } else {
        data = await registerUser(name.trim(), email.trim(), password);
      }

      // Store user info in localStorage
      localStorage.setItem('astroscan_user', JSON.stringify(data.user));
      setSuccess(data.message || (isLogin ? 'Login successful!' : 'Account created!'));

      // Navigate to dashboard after brief success message
      setTimeout(() => navigate('/dashboard/upload'), 800);
    } catch (err) {
      // 502 = our vite proxy returns this when backend is offline
      if (err.response?.status === 502) {
        setError('Cannot connect to server. Is the backend running?');
      } else if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        setError('Request timed out. Is the backend running?');
      } else {
        const detail = err.response?.data?.detail;
        if (typeof detail === 'string') {
          setError(detail);
        } else if (Array.isArray(detail)) {
          // Pydantic validation errors
          setError(detail.map((d) => d.msg).join(', '));
        } else if (err.code === 'ERR_NETWORK' || err.message?.includes('Network')) {
          setError('Cannot connect to server. Is the backend running?');
        } else {
          setError(err.message || 'Something went wrong');
        }
      }
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsLogin(!isLogin);
    setError(null);
    setSuccess(null);
  }

  const inputStyle = {
    width: '100%',
    padding: '0.7rem 0.75rem 0.7rem 2.5rem',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '6px',
    color: '#e1e1f6',
    fontSize: '0.85rem',
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'radial-gradient(circle at center, #131314 0%, #000000 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Shooting Stars */}
      <div className="shooting-star" style={{ top: '8%', left: '85%', animationDelay: '0s' }} />
      <div className="shooting-star" style={{ top: '25%', left: '75%', animationDelay: '4s' }} />
      <div className="shooting-star" style={{ top: '50%', left: '92%', animationDelay: '7s' }} />

      {/* Brand */}
      <div className="animate-fade-in-up" style={{ opacity: 0, marginBottom: '2.5rem', textAlign: 'center' }}>
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#5b8def" strokeWidth="1.5" style={{ margin: '0 auto 0.75rem' }}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
        </svg>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.03em', color: '#e1e1f6' }}>AstroScan</h1>
        <p style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8e9098', marginTop: '0.25rem' }}>
          Asteroid Detection Platform
        </p>
      </div>

      {/* Auth Card */}
      <div
        className="animate-fade-in-up animate-delay-1"
        style={{
          opacity: 0,
          width: '100%',
          maxWidth: '400px',
          padding: '2rem',
          backdropFilter: 'blur(20px)',
          background: 'rgba(255,255,255,0.025)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '10px',
        }}
      >
        {/* Tabs */}
        <div style={{
          display: 'flex',
          background: 'rgba(0,0,0,0.3)',
          borderRadius: '6px',
          padding: '3px',
          marginBottom: '2rem',
        }}>
          <button
            id="login-tab"
            onClick={() => switchMode() || setIsLogin(true)}
            style={{
              flex: 1,
              padding: '0.5rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              transition: 'all 0.3s',
              background: isLogin ? 'rgba(255,255,255,0.06)' : 'transparent',
              color: isLogin ? '#e1e1f6' : '#5a5c66',
            }}
          >
            Login
          </button>
          <button
            id="signup-tab"
            onClick={() => { switchMode(); setIsLogin(false); }}
            style={{
              flex: 1,
              padding: '0.5rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              transition: 'all 0.3s',
              background: !isLogin ? 'rgba(255,255,255,0.06)' : 'transparent',
              color: !isLogin ? '#e1e1f6' : '#5a5c66',
            }}
          >
            Sign Up
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div
            style={{
              padding: '0.6rem 0.75rem',
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: '5px',
              color: '#ef4444',
              fontSize: '0.8rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div
            style={{
              padding: '0.6rem 0.75rem',
              background: 'rgba(34,197,94,0.08)',
              border: '1px solid rgba(34,197,94,0.2)',
              borderRadius: '5px',
              color: '#22c55e',
              fontSize: '0.8rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            {success}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Name (signup only) */}
          {!isLogin && (
            <div>
              <label style={{ display: 'block', fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8e9098', marginBottom: '0.4rem', paddingLeft: '2px' }}>
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5c66" strokeWidth="1.5" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}>
                  <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
                </svg>
                <input
                  id="name-input"
                  type="text"
                  placeholder="Commander Shepard"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  style={{ ...inputStyle, opacity: loading ? 0.6 : 1 }}
                  onFocus={(e) => e.target.style.borderColor = 'rgba(91,141,239,0.4)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label style={{ display: 'block', fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8e9098', marginBottom: '0.4rem', paddingLeft: '2px' }}>
              Email
            </label>
            <div style={{ position: 'relative' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5c66" strokeWidth="1.5" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}>
                <rect x="2" y="4" width="20" height="16" rx="2" /><path d="M22 4L12 13 2 4" />
              </svg>
              <input
                id="email-input"
                type="email"
                placeholder="pilot@astroscan.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                style={{ ...inputStyle, opacity: loading ? 0.6 : 1 }}
                onFocus={(e) => e.target.style.borderColor = 'rgba(91,141,239,0.4)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label style={{ display: 'block', fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8e9098', marginBottom: '0.4rem', paddingLeft: '2px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5c66" strokeWidth="1.5" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}>
                <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
              <input
                id="password-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                style={{ ...inputStyle, opacity: loading ? 0.6 : 1 }}
                onFocus={(e) => e.target.style.borderColor = 'rgba(91,141,239,0.4)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
            </div>
            {!isLogin && (
              <p style={{ fontSize: '0.6rem', color: '#5a5c66', marginTop: '0.3rem', paddingLeft: '2px' }}>
                Minimum 6 characters
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              background: loading ? 'rgba(91,141,239,0.08)' : 'rgba(91,141,239,0.15)',
              border: '1px solid rgba(91,141,239,0.3)',
              borderRadius: '6px',
              color: '#e1e1f6',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              marginTop: '0.5rem',
              opacity: loading ? 0.7 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.target.style.background = 'rgba(91,141,239,0.25)';
                e.target.style.borderColor = 'rgba(91,141,239,0.5)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.background = loading ? 'rgba(91,141,239,0.08)' : 'rgba(91,141,239,0.15)';
              e.target.style.borderColor = 'rgba(91,141,239,0.3)';
            }}
          >
            {loading && (
              <div style={{ width: '14px', height: '14px', position: 'relative' }}>
                <div className="orbit-dot" style={{ width: '3px', height: '3px', background: '#5b8def', borderRadius: '50%', position: 'absolute', top: '50%', left: '50%' }} />
              </div>
            )}
            {loading
              ? (isLogin ? 'Logging in...' : 'Creating account...')
              : (isLogin ? 'Login →' : 'Create Account →')
            }
          </button>
        </form>

        {/* Divider */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          margin: '2rem 0 1.5rem',
        }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }} />
          <span style={{ fontSize: '0.6rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#5a5c66' }}>or</span>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }} />
        </div>

        {/* Quick toggle text */}
        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#8e9098' }}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <span
            onClick={switchMode}
            style={{
              color: '#5b8def',
              cursor: 'pointer',
              fontWeight: 600,
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => e.target.style.color = '#7ba4f5'}
            onMouseLeave={(e) => e.target.style.color = '#5b8def'}
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </span>
        </p>
      </div>

      {/* Bottom text */}
      <p className="animate-fade-in-up animate-delay-4" style={{
        opacity: 0,
        marginTop: '2rem',
        fontSize: '0.6rem',
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        color: '#5a5c66',
      }}>
        Secure Quantum Encryption Enabled
      </p>
    </div>
  );
}
