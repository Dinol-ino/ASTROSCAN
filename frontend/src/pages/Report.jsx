import { useSession } from '../context/SessionContext';
import { getCSVUrl, getPDFUrl } from '../api';
import { useNavigate } from 'react-router-dom';

export default function Report() {
  const { sessionId, filePaths, candidates } = useSession();
  const navigate = useNavigate();

  if (!sessionId) {
    return (
      <div style={{ maxWidth: '640px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>
          Export Report
        </h1>
        <p style={{ fontSize: '0.8rem', color: '#8e9098', marginBottom: '2rem' }}>
          Download analysis results as CSV or PDF
        </p>
        <div style={{ padding: '0.6rem 0.75rem', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '5px', color: '#f59e0b', fontSize: '0.8rem' }}>
          No active session.{' '}
          <span onClick={() => navigate('/dashboard/upload')} style={{ textDecoration: 'underline', cursor: 'pointer' }}>Upload frames first</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '640px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>
        Export Report
      </h1>
      <p style={{ fontSize: '0.8rem', color: '#8e9098', marginBottom: '2rem' }}>
        Download analysis results as CSV or PDF
      </p>

      {/* Session summary */}
      <div style={{
        padding: '1.25rem',
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '6px',
        marginBottom: '1.5rem',
      }}>
        <div style={{ fontSize: '0.65rem', color: '#5a5c66', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1rem' }}>
          Session Summary
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#8e9098' }}>Session ID</span>
            <span style={{ color: '#e1e1f6', fontFamily: 'monospace' }}>{sessionId}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#8e9098' }}>Files Uploaded</span>
            <span style={{ color: '#e1e1f6' }}>{filePaths.length}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#8e9098' }}>Candidates Found</span>
            <span style={{ color: '#e1e1f6' }}>{candidates.length}</span>
          </div>
        </div>
      </div>

      {/* Export buttons */}
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <a
          id="download-csv-btn"
          href={getCSVUrl(sessionId)}
          download
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.7rem 1.5rem',
            background: 'rgba(91,141,239,0.15)',
            border: '1px solid rgba(91,141,239,0.3)',
            borderRadius: '6px',
            color: '#e1e1f6',
            fontSize: '0.8rem',
            fontWeight: 600,
            textDecoration: 'none',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(91,141,239,0.25)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(91,141,239,0.15)'; }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 16V4m0 12l-4-4m4 4l4-4M4 20h16" />
          </svg>
          Download CSV
        </a>

        <a
          id="download-pdf-btn"
          href={getPDFUrl(sessionId)}
          download
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.7rem 1.5rem',
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '6px',
            color: '#8e9098',
            fontSize: '0.8rem',
            fontWeight: 600,
            textDecoration: 'none',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 16V4m0 12l-4-4m4 4l4-4M4 20h16" />
          </svg>
          Download PDF
        </a>
      </div>
    </div>
  );
}
