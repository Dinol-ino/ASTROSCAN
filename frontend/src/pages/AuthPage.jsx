import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    const user = { name: isLogin ? 'User' : name, email };
    localStorage.setItem('astroscan_user', JSON.stringify(user));
    navigate('/dashboard/upload');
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
            onClick={() => setIsLogin(true)}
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
            onClick={() => setIsLogin(false)}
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
                  type="text"
                  placeholder="Commander Shepard"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={inputStyle}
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
                type="email"
                placeholder="pilot@astroscan.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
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
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = 'rgba(91,141,239,0.4)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
            </div>
          </div>

          {/* Submit */}
          <button
            id="auth-submit-btn"
            type="submit"
            style={{
              width: '100%',
              padding: '0.75rem',
              background: 'rgba(91,141,239,0.15)',
              border: '1px solid rgba(91,141,239,0.3)',
              borderRadius: '6px',
              color: '#e1e1f6',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              marginTop: '0.5rem',
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(91,141,239,0.25)';
              e.target.style.borderColor = 'rgba(91,141,239,0.5)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(91,141,239,0.15)';
              e.target.style.borderColor = 'rgba(91,141,239,0.3)';
            }}
          >
            {isLogin ? 'Login' : 'Create Account'} →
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

        {/* Social buttons */}
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {['Google', 'GitHub'].map((provider) => (
            <button
              key={provider}
              style={{
                flex: 1,
                padding: '0.6rem',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '6px',
                color: '#8e9098',
                fontSize: '0.75rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
              onMouseLeave={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.06)'}
            >
              {provider}
            </button>
          ))}
        </div>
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
