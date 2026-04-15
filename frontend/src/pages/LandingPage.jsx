import { useNavigate } from 'react-router-dom';
import Galaxy from '../components/Galaxy';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* Galaxy Background */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <Galaxy
          mouseRepulsion
          mouseInteraction
          density={0.7}
          glowIntensity={0.3}
          saturation={0}
          hueShift={140}
          twinkleIntensity={0.6}
          rotationSpeed={0.08}
          repulsionStrength={1.5}
          speed={0.8}
          transparent={false}
        />
      </div>

      {/* Hero Content */}
      <div style={{
        position: 'relative',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        padding: '2rem',
        textAlign: 'center',
      }}>
        {/* Icon */}
        <div className="animate-fade-in-up" style={{ opacity: 0 }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#5b8def" strokeWidth="1.5" style={{ marginBottom: '1.5rem' }}>
            <circle cx="12" cy="12" r="3" />
            <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
          </svg>
        </div>

        {/* Title */}
        <h1
          className="animate-fade-in-up animate-delay-1"
          style={{
            opacity: 0,
            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: '#e1e1f6',
            lineHeight: 1.1,
            marginBottom: '0.75rem',
          }}
        >
          AstroScan
        </h1>

        {/* Subtitle */}
        <p
          className="animate-fade-in-up animate-delay-2"
          style={{
            opacity: 0,
            fontSize: '0.8rem',
            letterSpacing: '0.25em',
            textTransform: 'uppercase',
            color: '#8e9098',
            marginBottom: '3rem',
          }}
        >
          Asteroid Detection &amp; Analysis Platform
        </p>

        {/* CTA */}
        <button
          id="get-started-btn"
          className="animate-fade-in-up animate-delay-3"
          onClick={() => navigate('/auth')}
          style={{
            opacity: 0,
            padding: '0.75rem 2.5rem',
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '6px',
            color: '#e1e1f6',
            fontSize: '0.8rem',
            fontWeight: 500,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.target.style.borderColor = 'rgba(91,141,239,0.5)';
            e.target.style.background = 'rgba(91,141,239,0.08)';
          }}
          onMouseLeave={(e) => {
            e.target.style.borderColor = 'rgba(255,255,255,0.15)';
            e.target.style.background = 'transparent';
          }}
        >
          Get Started →
        </button>

        {/* Bottom tagline */}
        <p
          className="animate-fade-in-up animate-delay-5"
          style={{
            opacity: 0,
            position: 'absolute',
            bottom: '2rem',
            fontSize: '0.65rem',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#5a5c66',
          }}
        >
          Powered by CNN &amp; Physics-Informed Neural Networks
        </p>
      </div>
    </div>
  );
}
