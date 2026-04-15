import { useState } from 'react';
import { useSession } from '../context/SessionContext';
import { checkAuthenticity } from '../api';
import { useNavigate } from 'react-router-dom';

export default function Authenticity() {
  const { filePaths, authenticityResult, setAuthenticityResult } = useSession();
  const [selectedFile, setSelectedFile] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  async function handleCheck() {
    if (!selectedFile) {
      setError('Select a file to check');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await checkAuthenticity(selectedFile);
      setAuthenticityResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Authenticity check failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: '640px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>
        Authenticity Check
      </h1>
      <p style={{ fontSize: '0.8rem', color: '#8e9098', marginBottom: '2rem' }}>
        Verify the authenticity and integrity of uploaded frames
      </p>

      {!filePaths.length ? (
        <div style={{ padding: '0.6rem 0.75rem', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '5px', color: '#f59e0b', fontSize: '0.8rem' }}>
          No files uploaded.{' '}
          <span onClick={() => navigate('/dashboard/upload')} style={{ textDecoration: 'underline', cursor: 'pointer' }}>Upload frames first</span>
        </div>
      ) : (
        <>
          {/* File selector */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.6rem', color: '#5a5c66', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              Select frame
            </label>
            <select
              value={selectedFile}
              onChange={(e) => setSelectedFile(e.target.value)}
              style={{
                width: '100%',
                padding: '0.6rem 0.75rem',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '5px',
                color: '#e1e1f6',
                fontSize: '0.8rem',
                outline: 'none',
              }}
            >
              <option value="" style={{ background: '#191a29' }}>Choose a file...</option>
              {filePaths.map((fp, i) => (
                <option key={i} value={fp} style={{ background: '#191a29' }}>{fp.split('/').pop() || fp.split('\\').pop()}</option>
              ))}
            </select>
          </div>

          {error && (
            <div style={{ padding: '0.6rem 0.75rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '5px', color: '#ef4444', fontSize: '0.8rem', marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <button
            id="check-authenticity-btn"
            onClick={handleCheck}
            disabled={loading || !selectedFile}
            style={{
              padding: '0.7rem 2rem',
              background: selectedFile ? 'rgba(91,141,239,0.15)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${selectedFile ? 'rgba(91,141,239,0.3)' : 'rgba(255,255,255,0.06)'}`,
              borderRadius: '6px',
              color: selectedFile ? '#e1e1f6' : '#5a5c66',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: selectedFile ? 'pointer' : 'not-allowed',
              marginBottom: '2rem',
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? 'Checking...' : 'Run Authenticity Check'}
          </button>
        </>
      )}

      {/* Result */}
      {authenticityResult && (
        <div style={{
          padding: '1.25rem',
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: '6px',
        }}>
          <div style={{ fontSize: '0.65rem', color: '#5a5c66', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1rem' }}>
            Authenticity Result
          </div>

          {/* Render each key/value */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {Object.entries(authenticityResult).map(([key, val]) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#8e9098', textTransform: 'capitalize', flexShrink: 0 }}>
                  {key.replace(/_/g, ' ')}
                </span>
                <span style={{ fontSize: '0.8rem', color: '#e1e1f6', textAlign: 'right', wordBreak: 'break-word' }}>
                  {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
