import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState, useMemo } from 'react';
import { checkHealth } from '../api';

const navItems = [
  {
    to: '/dashboard/upload',
    label: 'Upload',
    asteroid: { name: 'Ceres', size: 22, color: '#5b8def', craters: 4, rotation: 12 },
  },
  {
    to: '/dashboard/detection',
    label: 'Detection',
    asteroid: { name: 'Vesta', size: 20, color: '#38bdf8', craters: 3, rotation: 18 },
  },
  {
    to: '/dashboard/trajectory',
    label: 'Trajectory',
    asteroid: { name: 'Pallas', size: 18, color: '#a78bfa', craters: 5, rotation: 15 },
  },
  {
    to: '/dashboard/authenticity',
    label: 'Authenticity',
    asteroid: { name: 'Hygiea', size: 17, color: '#22c55e', craters: 3, rotation: 22 },
  },
  {
    to: '/dashboard/report',
    label: 'Report',
    asteroid: { name: 'Juno', size: 19, color: '#f59e0b', craters: 4, rotation: 10 },
  },
];

function AsteroidIcon({ asteroid, isActive, isHovered }) {
  const { size, color, craters, rotation } = asteroid;
  const glowOpacity = isActive ? 0.6 : isHovered ? 0.3 : 0;
  const scale = isActive ? 1.15 : isHovered ? 1.08 : 1;

  // Generate deterministic crater positions based on asteroid properties
  const craterPositions = useMemo(() => {
    const positions = [];
    const seed = craters * rotation;
    for (let i = 0; i < craters; i++) {
      const angle = ((seed + i * 137.5) % 360) * (Math.PI / 180);
      const dist = 2 + (i * 1.7) % 4;
      positions.push({
        cx: Math.cos(angle) * dist,
        cy: Math.sin(angle) * dist,
        r: 1 + (i % 2) * 0.8,
      });
    }
    return positions;
  }, [craters, rotation]);

  return (
    <div
      style={{
        width: `${size + 10}px`,
        height: `${size + 10}px`,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'transform 0.3s ease',
        transform: `scale(${scale})`,
        flexShrink: 0,
      }}
    >
      {/* Glow ring */}
      <div
        style={{
          position: 'absolute',
          inset: '-4px',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${color}33 0%, transparent 70%)`,
          opacity: glowOpacity,
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* Orbit ring */}
      {isActive && (
        <div
          style={{
            position: 'absolute',
            inset: '-6px',
            borderRadius: '50%',
            border: `1px solid ${color}44`,
            animation: `spin ${rotation}s linear infinite`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '-2px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '3px',
              height: '3px',
              borderRadius: '50%',
              background: color,
              boxShadow: `0 0 4px ${color}`,
            }}
          />
        </div>
      )}

      {/* Asteroid body */}
      <svg
        width={size}
        height={size}
        viewBox="-12 -12 24 24"
        style={{
          filter: isActive ? `drop-shadow(0 0 4px ${color}88)` : 'none',
          transition: 'filter 0.3s ease',
          animation: `gentleFloat ${4 + rotation * 0.1}s ease-in-out infinite`,
        }}
      >
        {/* Irregular asteroid shape */}
        <path
          d="M0,-8 C3,-8.5 7,-6 8.5,-3 C10,0 9,4 7,6.5 C5,9 2,9.5 -1,9 C-4,8.5 -7,6 -8.5,3 C-10,0 -9,-4 -7,-6.5 C-5,-9 -3,-8.5 0,-8Z"
          fill={`${color}33`}
          stroke={color}
          strokeWidth="0.8"
          style={{ transition: 'all 0.3s ease' }}
        />
        {/* Surface details (craters) */}
        {craterPositions.map((crater, i) => (
          <circle
            key={i}
            cx={crater.cx}
            cy={crater.cy}
            r={crater.r}
            fill={`${color}22`}
            stroke={`${color}55`}
            strokeWidth="0.4"
          />
        ))}
        {/* Highlight */}
        <ellipse
          cx="-3"
          cy="-3"
          rx="2.5"
          ry="1.5"
          fill={`${color}22`}
          transform="rotate(-30)"
        />
      </svg>
    </div>
  );
}

function SidebarStarfield() {
  const stars = useMemo(() => {
    const s = [];
    for (let i = 0; i < 40; i++) {
      s.push({
        left: `${(i * 17.3) % 100}%`,
        top: `${(i * 31.7) % 100}%`,
        size: 0.5 + (i % 3) * 0.5,
        opacity: 0.15 + (i % 5) * 0.08,
        delay: (i * 0.3) % 4,
      });
    }
    return s;
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {stars.map((star, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            borderRadius: '50%',
            background: '#fff',
            opacity: star.opacity,
            animation: `twinkle ${2 + star.delay}s ease-in-out infinite`,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function DashboardLayout() {
  const navigate = useNavigate();
  const [health, setHealth] = useState(null);
  const [user, setUser] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('astroscan_user');
    if (!stored) { navigate('/auth'); return; }
    setUser(JSON.parse(stored));

    // Graceful health check — silent failure, no console spam
    const doCheck = () => {
      checkHealth()
        .then(() => setHealth('ok'))
        .catch(() => setHealth('error'));
    };
    doCheck();
    const interval = setInterval(doCheck, 60000); // reduced from 30s to 60s
    return () => clearInterval(interval);
  }, [navigate]);

  function handleLogout() {
    localStorage.removeItem('astroscan_user');
    navigate('/');
  }

  const sidebarWidth = collapsed ? '68px' : '240px';

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: '#0b0d1b' }}>
      {/* Sidebar */}
      <nav
        style={{
          width: sidebarWidth,
          minWidth: sidebarWidth,
          background: 'linear-gradient(180deg, #0d0f20 0%, #111328 50%, #0d0f20 100%)',
          borderRight: '1px solid rgba(255,255,255,0.04)',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.25rem 0',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <SidebarStarfield />

        {/* Header */}
        <div
          style={{
            padding: '0 1rem',
            marginBottom: '1.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <button
            onClick={() => setCollapsed(!collapsed)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b8def" strokeWidth="1.5">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4" />
            </svg>
          </button>
          {!collapsed && (
            <span
              style={{
                fontWeight: 700,
                fontSize: '1rem',
                color: '#e1e1f6',
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
                opacity: collapsed ? 0 : 1,
                transition: 'opacity 0.2s ease',
              }}
            >
              AstroScan
            </span>
          )}
        </div>

        {/* Health indicator */}
        <div
          style={{
            padding: '0 1rem',
            marginBottom: '1.25rem',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.6rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#4a4c56',
              justifyContent: collapsed ? 'center' : 'flex-start',
            }}
          >
            <div
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: health === 'ok' ? '#22c55e' : health === 'error' ? '#ef4444' : '#4a4c56',
                boxShadow:
                  health === 'ok'
                    ? '0 0 6px #22c55e, 0 0 12px rgba(34,197,94,0.3)'
                    : health === 'error'
                    ? '0 0 6px #ef4444'
                    : 'none',
                transition: 'all 0.3s ease',
                flexShrink: 0,
              }}
            />
            {!collapsed && (
              <span>API {health === 'ok' ? 'Online' : health === 'error' ? 'Offline' : '...'}</span>
            )}
          </div>
        </div>

        {/* Section label */}
        {!collapsed && (
          <div
            style={{
              padding: '0 1rem',
              marginBottom: '0.5rem',
              fontSize: '0.55rem',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: '#3a3c46',
              position: 'relative',
              zIndex: 2,
            }}
          >
            Asteroids
          </div>
        )}

        {/* Nav items — asteroid menu */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            padding: '0 0.5rem',
            position: 'relative',
            zIndex: 2,
          }}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onMouseEnter={() => setHoveredItem(item.to)}
              onMouseLeave={() => setHoveredItem(null)}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: collapsed ? '0' : '0.75rem',
                padding: collapsed ? '0.65rem 0' : '0.55rem 0.65rem',
                borderRadius: '8px',
                textDecoration: 'none',
                fontSize: '0.78rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#e1e1f6' : '#7e8090',
                background: isActive
                  ? `linear-gradient(135deg, ${item.asteroid.color}15 0%, ${item.asteroid.color}08 100%)`
                  : hoveredItem === item.to
                  ? 'rgba(255,255,255,0.02)'
                  : 'transparent',
                border: isActive
                  ? `1px solid ${item.asteroid.color}25`
                  : '1px solid transparent',
                transition: 'all 0.25s ease',
                justifyContent: collapsed ? 'center' : 'flex-start',
                position: 'relative',
                overflow: 'hidden',
              })}
            >
              {({ isActive }) => (
                <>
                  {/* Active indicator line */}
                  {isActive && (
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: '20%',
                        bottom: '20%',
                        width: '2px',
                        borderRadius: '0 2px 2px 0',
                        background: item.asteroid.color,
                        boxShadow: `0 0 8px ${item.asteroid.color}`,
                      }}
                    />
                  )}

                  <AsteroidIcon
                    asteroid={item.asteroid}
                    isActive={isActive}
                    isHovered={hoveredItem === item.to}
                  />

                  {!collapsed && (
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                      <span style={{ lineHeight: 1.2 }}>{item.label}</span>
                      <span
                        style={{
                          fontSize: '0.55rem',
                          color: isActive ? `${item.asteroid.color}bb` : '#4a4c56',
                          letterSpacing: '0.05em',
                          transition: 'color 0.2s ease',
                        }}
                      >
                        {item.asteroid.name}
                      </span>
                    </div>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* User + Logout */}
        <div
          style={{
            padding: '0 0.75rem',
            borderTop: '1px solid rgba(255,255,255,0.04)',
            paddingTop: '1rem',
            position: 'relative',
            zIndex: 2,
          }}
        >
          {user && !collapsed && (
            <div
              style={{
                fontSize: '0.7rem',
                color: '#6e7080',
                marginBottom: '0.75rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <div
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #5b8def33, #a78bfa33)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.55rem',
                  color: '#8e9098',
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                {(user.email || user.name || '?')[0].toUpperCase()}
              </div>
              {user.email || user.name}
            </div>
          )}
          <button
            id="logout-btn"
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: collapsed ? '0.5rem 0' : '0.5rem',
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '6px',
              color: '#4a4c56',
              fontSize: '0.65rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              letterSpacing: '0.05em',
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = 'rgba(239,68,68,0.25)';
              e.target.style.color = '#ef4444';
              e.target.style.background = 'rgba(239,68,68,0.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = 'rgba(255,255,255,0.05)';
              e.target.style.color = '#4a4c56';
              e.target.style.background = 'transparent';
            }}
          >
            {collapsed ? '←' : 'Logout'}
          </button>
        </div>
      </nav>

      {/* Main content */}
      <main
        style={{
          flex: 1,
          overflow: 'auto',
          padding: '2rem',
          background: '#0b0d1b',
        }}
      >
        <Outlet />
      </main>

      {/* Inline keyframes */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes gentleFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-1.5px); }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
