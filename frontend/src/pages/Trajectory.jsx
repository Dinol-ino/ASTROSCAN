import { useState } from 'react';
import { useSession } from '../context/SessionContext';
import { analyzeTrajectory, getExplanation } from '../api';

export default function Trajectory() {
  const { trajectoryResult, setTrajectoryResult, explanation, setExplanation } = useSession();
  const [points, setPoints] = useState([
    { t_sec: '', ra_deg: '', dec_deg: '' },
    { t_sec: '', ra_deg: '', dec_deg: '' },
    { t_sec: '', ra_deg: '', dec_deg: '' },
  ]);
  const [loading, setLoading] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [error, setError] = useState(null);

  function updatePoint(idx, field, value) {
    setPoints((prev) => prev.map((p, i) => i === idx ? { ...p, [field]: value } : p));
  }

  function addPoint() {
    setPoints((prev) => [...prev, { t_sec: '', ra_deg: '', dec_deg: '' }]);
  }

  function removePoint(idx) {
    if (points.length <= 2) return;
    setPoints((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleAnalyze() {
    const detections = points
      .filter((p) => p.t_sec !== '' && p.ra_deg !== '' && p.dec_deg !== '')
      .map((p) => ({ t_sec: Number(p.t_sec), ra_deg: Number(p.ra_deg), dec_deg: Number(p.dec_deg) }));
    if (detections.length < 2) {
      setError('At least 2 complete data points required');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeTrajectory(detections);
      setTrajectoryResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Trajectory analysis failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleExplain() {
    if (!trajectoryResult) return;
    setExplaining(true);
    try {
      const data = await getExplanation(trajectoryResult);
      setExplanation(data.explanation);
    } catch (err) {
      setError(err.response?.data?.detail || 'Explanation failed');
    } finally {
      setExplaining(false);
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '0.5rem 0.6rem',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '4px',
    color: '#e1e1f6',
    fontSize: '0.8rem',
    outline: 'none',
    textAlign: 'center',
  };

  return (
    <div style={{ maxWidth: '640px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>
        Trajectory Analysis
      </h1>
      <p style={{ fontSize: '0.8rem', color: '#8e9098', marginBottom: '2rem' }}>
        Input detection points to analyze asteroid motion via PINN
      </p>

      {/* Data table */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 36px', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.6rem', color: '#5a5c66', letterSpacing: '0.1em', textTransform: 'uppercase', textAlign: 'center' }}>t (sec)</span>
          <span style={{ fontSize: '0.6rem', color: '#5a5c66', letterSpacing: '0.1em', textTransform: 'uppercase', textAlign: 'center' }}>RA (deg)</span>
          <span style={{ fontSize: '0.6rem', color: '#5a5c66', letterSpacing: '0.1em', textTransform: 'uppercase', textAlign: 'center' }}>Dec (deg)</span>
          <span />
        </div>
        {points.map((p, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 36px', gap: '0.5rem', marginBottom: '4px' }}>
            <input type="number" placeholder="0" value={p.t_sec} onChange={(e) => updatePoint(i, 't_sec', e.target.value)} style={inputStyle} />
            <input type="number" placeholder="0.00" value={p.ra_deg} onChange={(e) => updatePoint(i, 'ra_deg', e.target.value)} style={inputStyle} />
            <input type="number" placeholder="0.00" value={p.dec_deg} onChange={(e) => updatePoint(i, 'dec_deg', e.target.value)} style={inputStyle} />
            <button
              onClick={() => removePoint(i)}
              style={{
                background: 'none',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '4px',
                color: '#5a5c66',
                fontSize: '0.9rem',
                cursor: points.length > 2 ? 'pointer' : 'not-allowed',
                opacity: points.length > 2 ? 1 : 0.3,
              }}
            >
              ×
            </button>
          </div>
        ))}
        <button
          onClick={addPoint}
          style={{
            marginTop: '0.5rem',
            padding: '0.4rem 0.75rem',
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '4px',
            color: '#5a5c66',
            fontSize: '0.7rem',
            cursor: 'pointer',
          }}
        >
          + Add Point
        </button>
      </div>

      {error && (
        <div style={{ padding: '0.6rem 0.75rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '5px', color: '#ef4444', fontSize: '0.8rem', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
        <button
          id="analyze-trajectory-btn"
          onClick={handleAnalyze}
          disabled={loading}
          style={{
            padding: '0.7rem 2rem',
            background: 'rgba(91,141,239,0.15)',
            border: '1px solid rgba(91,141,239,0.3)',
            borderRadius: '6px',
            color: '#e1e1f6',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? 'Analyzing...' : 'Analyze Trajectory'}
        </button>

        {trajectoryResult && (
          <button
            onClick={handleExplain}
            disabled={explaining}
            style={{
              padding: '0.7rem 1.5rem',
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '6px',
              color: '#8e9098',
              fontSize: '0.8rem',
              fontWeight: 500,
              cursor: 'pointer',
              opacity: explaining ? 0.6 : 1,
            }}
          >
            {explaining ? 'Generating...' : 'Explain Result'}
          </button>
        )}
      </div>

      {/* Trajectory Result */}
      {trajectoryResult && (
        <div style={{
          padding: '1.25rem',
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: '6px',
          marginBottom: '1rem',
        }}>
          <div style={{ fontSize: '0.65rem', color: '#5a5c66', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            Trajectory Result
          </div>
          <pre style={{
            fontSize: '0.8rem',
            color: '#e1e1f6',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontFamily: 'monospace',
            lineHeight: 1.6,
          }}>
            {JSON.stringify(trajectoryResult, null, 2)}
          </pre>
        </div>
      )}

      {/* Explanation */}
      {explanation && (
        <div style={{
          padding: '1.25rem',
          background: 'rgba(91,141,239,0.04)',
          border: '1px solid rgba(91,141,239,0.15)',
          borderRadius: '6px',
        }}>
          <div style={{ fontSize: '0.65rem', color: '#5b8def', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            Explanation
          </div>
          <p style={{ fontSize: '0.85rem', color: '#e1e1f6', lineHeight: 1.7 }}>{explanation}</p>
        </div>
      )}
    </div>
  );
}
