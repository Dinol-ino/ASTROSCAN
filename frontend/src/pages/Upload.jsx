import { useState, useRef, useCallback } from 'react';
import { useSession } from '../context/SessionContext';
import { uploadFiles } from '../api';
import { useNavigate } from 'react-router-dom';

const ACCEPTED = '.fits,.fit,.tiff,.tif,.png,.jpg,.jpeg';

export default function Upload() {
  const { setSessionId, setFilePaths } = useSession();
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const handleFiles = useCallback((newFiles) => {
    setError(null);
    setSuccess(null);
    const arr = Array.from(newFiles);
    setFiles((prev) => [...prev, ...arr]);
  }, []);

  function removeFile(idx) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleUpload() {
    if (files.length < 3) {
      setError('Minimum 3 frames required');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const data = await uploadFiles(files);
      setSessionId(data.session_id);
      setFilePaths(data.file_paths);
      setSuccess(`${data.file_count} files uploaded • Session: ${data.session_id}`);
      setTimeout(() => navigate('/dashboard/detection'), 1200);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div style={{ maxWidth: '640px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>
        Upload Frames
      </h1>
      <p style={{ fontSize: '0.8rem', color: '#8e9098', marginBottom: '2rem' }}>
        Upload at least 3 astronomical image frames for analysis
      </p>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        style={{
          border: `1px dashed ${dragOver ? 'rgba(91,141,239,0.5)' : 'rgba(255,255,255,0.1)'}`,
          borderRadius: '8px',
          padding: '3rem 2rem',
          textAlign: 'center',
          cursor: 'pointer',
          background: dragOver ? 'rgba(91,141,239,0.04)' : 'transparent',
          transition: 'all 0.2s',
          marginBottom: '1.5rem',
        }}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#5a5c66" strokeWidth="1.5" style={{ margin: '0 auto 1rem', display: 'block' }}>
          <path d="M12 16V4m0 0l-4 4m4-4l4 4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 16v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p style={{ fontSize: '0.8rem', color: '#8e9098', marginBottom: '0.25rem' }}>Drop files here or click to browse</p>
        <p style={{ fontSize: '0.65rem', color: '#5a5c66' }}>FITS, TIFF, PNG, JPG accepted</p>
        <input ref={inputRef} type="file" accept={ACCEPTED} multiple onChange={(e) => handleFiles(e.target.files)} style={{ display: 'none' }} />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.65rem', color: '#5a5c66', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            {files.length} file{files.length !== 1 ? 's' : ''} selected
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {files.map((f, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.5rem 0.75rem',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.04)',
                borderRadius: '5px',
                fontSize: '0.8rem',
              }}>
                <span style={{ color: '#e1e1f6', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{f.name}</span>
                <span style={{ color: '#5a5c66', fontSize: '0.7rem', marginLeft: '1rem', flexShrink: 0 }}>{(f.size / 1024).toFixed(0)} KB</span>
                <button
                  onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                  style={{ marginLeft: '0.75rem', background: 'none', border: 'none', color: '#5a5c66', cursor: 'pointer', fontSize: '1rem', lineHeight: 1 }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      {error && (
        <div style={{ padding: '0.6rem 0.75rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '5px', color: '#ef4444', fontSize: '0.8rem', marginBottom: '1rem' }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ padding: '0.6rem 0.75rem', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '5px', color: '#22c55e', fontSize: '0.8rem', marginBottom: '1rem' }}>
          {success}
        </div>
      )}

      {/* Upload button */}
      <button
        id="upload-btn"
        onClick={handleUpload}
        disabled={uploading || files.length < 3}
        style={{
          padding: '0.7rem 2rem',
          background: files.length >= 3 ? 'rgba(91,141,239,0.15)' : 'rgba(255,255,255,0.03)',
          border: `1px solid ${files.length >= 3 ? 'rgba(91,141,239,0.3)' : 'rgba(255,255,255,0.06)'}`,
          borderRadius: '6px',
          color: files.length >= 3 ? '#e1e1f6' : '#5a5c66',
          fontSize: '0.8rem',
          fontWeight: 600,
          cursor: files.length >= 3 ? 'pointer' : 'not-allowed',
          transition: 'all 0.2s',
          opacity: uploading ? 0.6 : 1,
        }}
      >
        {uploading ? 'Uploading...' : `Upload ${files.length} Frame${files.length !== 1 ? 's' : ''}`}
      </button>
      {files.length > 0 && files.length < 3 && (
        <span style={{ fontSize: '0.7rem', color: '#5a5c66', marginLeft: '0.75rem' }}>
          Need {3 - files.length} more
        </span>
      )}
    </div>
  );
}
