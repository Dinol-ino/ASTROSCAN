import { useState, useEffect } from 'react';
import { useSession } from '../context/SessionContext';
import { detectCandidates } from '../api';
import { useNavigate } from 'react-router-dom';

export default function Detection() {
  const { filePaths, candidates, setCandidates } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ran, setRan] = useState(false);
  const navigate = useNavigate();

  async function runDetection() {
    if (!filePaths.length) {
      setError('No files uploaded. Please upload frames first.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await detectCandidates(filePaths);
      setCandidates(data.candidates || []);
      setRan(true);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Detection failed');
    } finally {
      setLoading(false);
    }
  }

  function confidenceColor(c) {
    if (c >= 0.8) return '#22c55e';
    if (c >= 0.5) return '#f59e0b';
    return '#ef4444';
  }

  return (
    <div style={{ maxWidth: '720px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>
        Detection Results
      </h1>
      <p style={{ fontSize: '0.8rem', color: '#8e9098', marginBottom: '2rem' }}>
        Run the CNN pipeline on uploaded frames to detect asteroid candidates
      </p>

      {/* Run button */}
      {!ran && (
        <button
          id="run-detection-btn"
          onClick={runDetection}
          disabled={loading || !filePaths.length}
          style={{
            padding: '0.7rem 2rem',
            background: filePaths.length ? 'rgba(91,141,239,0.15)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${filePaths.length ? 'rgba(91,141,239,0.3)' : 'rgba(255,255,255,0.06)'}`,
            borderRadius: '6px',
            color: filePaths.length ? '#e1e1f6' : '#5a5c66',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: filePaths.length ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s',
            marginBottom: '2rem',
          }}
        >
          {loading ? 'Analyzing...' : 'Run Detection'}
        </button>
      )}

      {!filePaths.length && (
        <div style={{ padding: '0.6rem 0.75rem', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '5px', color: '#f59e0b', fontSize: '0.8rem', marginBottom: '1rem' }}>
          Upload frames first →{' '}
          <span onClick={() => navigate('/dashboard/upload')} style={{ textDecoration: 'underline', cursor: 'pointer' }}>Go to Upload</span>
        </div>
      )}

      {error && (
        <div style={{ padding: '0.6rem 0.75rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '5px', color: '#ef4444', fontSize: '0.8rem', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#8e9098', fontSize: '0.8rem' }}>
          <div style={{ width: '20px', height: '20px', position: 'relative' }}>
            <div className="orbit-dot" style={{ width: '4px', height: '4px', background: '#5b8def', borderRadius: '50%', position: 'absolute', top: '50%', left: '50%' }} />
          </div>
          Processing frames through CNN pipeline...
        </div>
      )}

      {/* Results */}
      {ran && !loading && (
        <>
          <div style={{ fontSize: '0.65rem', color: '#5a5c66', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1rem' }}>
            {candidates.length} candidate{candidates.length !== 1 ? 's' : ''} detected
          </div>

          {candidates.length === 0 && (
            <p style={{ color: '#8e9098', fontSize: '0.85rem' }}>No asteroid candidates found in the uploaded frames.</p>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {candidates.map((c, i) => (
              <div key={i} style={{
                padding: '1rem',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '6px',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{
                      fontSize: '0.6rem',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '3px',
                      background: c.label === 'asteroid' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                      color: c.label === 'asteroid' ? '#22c55e' : '#ef4444',
                      border: `1px solid ${c.label === 'asteroid' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
                    }}>
                      {c.label}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: '#e1e1f6', fontWeight: 600 }}>Candidate #{i + 1}</span>
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: confidenceColor(c.confidence) }}>
                    {(c.confidence * 100).toFixed(1)}%
                  </span>
                </div>

                {/* Confidence bar */}
                <div style={{ height: '3px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginBottom: '0.75rem' }}>
                  <div style={{
                    width: `${c.confidence * 100}%`,
                    height: '100%',
                    background: confidenceColor(c.confidence),
                    borderRadius: '2px',
                    transition: 'width 0.5s ease',
                  }} />
                </div>

                {/* Coordinates */}
                <div style={{ display: 'flex', gap: '2rem', fontSize: '0.75rem', color: '#8e9098' }}>
                  <span>X: {c.mean_x?.toFixed(1)}</span>
                  <span>Y: {c.mean_y?.toFixed(1)}</span>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                  <button
                    onClick={() => navigate('/dashboard/trajectory')}
                    style={{
                      padding: '0.4rem 0.75rem',
                      background: 'transparent',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '4px',
                      color: '#8e9098',
                      fontSize: '0.7rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.2)'}
                    onMouseLeave={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                  >
                    Trajectory →
                  </button>
                  <button
                    onClick={() => navigate('/dashboard/authenticity')}
                    style={{
                      padding: '0.4rem 0.75rem',
                      background: 'transparent',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '4px',
                      color: '#8e9098',
                      fontSize: '0.7rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.2)'}
                    onMouseLeave={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                  >
                    Authenticity →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
