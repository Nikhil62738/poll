import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pollsAPI } from '../utils/api';
import toast from 'react-hot-toast';

const defaultExpiry = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 16);
};

export default function CreatePoll() {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [expiresAt, setExpiresAt] = useState(defaultExpiry());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const addOption = () => {
    if (options.length < 5) setOptions([...options, '']);
  };

  const removeOption = (i) => {
    if (options.length > 2) setOptions(options.filter((_, idx) => idx !== i));
  };

  const updateOption = (i, val) => {
    const updated = [...options];
    updated[i] = val;
    setOptions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const filled = options.filter(o => o.trim());
    if (filled.length < 2) return setError('Please provide at least 2 options');
    setLoading(true);
    try {
      const res = await pollsAPI.create({ question, options: filled, expiresAt });
      toast.success('Poll created successfully! 🎉');
      navigate(`/poll/${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create poll');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container fade-in" style={{ maxWidth: '680px' }}>
      <div className="mb-3">
        <h1 className="page-title">Create a Poll</h1>
        <p className="text-muted text-sm">Ask a question and let the community decide</p>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Your question *</label>
            <textarea
              className="form-control"
              placeholder="e.g. What's the best programming language for beginners?"
              value={question}
              onChange={e => setQuestion(e.target.value)}
              rows={3}
              style={{ resize: 'vertical' }}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Answer options * ({options.length}/5)</label>
            {options.map((opt, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', minWidth: '20px' }}>{i + 1}.</span>
                <input
                  type="text"
                  className="form-control"
                  placeholder={`Option ${i + 1}`}
                  value={opt}
                  onChange={e => updateOption(i, e.target.value)}
                  style={{ flex: 1 }}
                />
                {options.length > 2 && (
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeOption(i)}>✕</button>
                )}
              </div>
            ))}
            {options.length < 5 && (
              <button type="button" className="btn btn-secondary btn-sm mt-1" onClick={addOption}>
                + Add option
              </button>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Poll expiry *</label>
            <input
              type="datetime-local"
              className="form-control"
              value={expiresAt}
              onChange={e => setExpiresAt(e.target.value)}
              min={new Date().toISOString().slice(0, 16)}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-lg" style={{ flex: 1 }} disabled={loading}>
              {loading ? <><span className="spinner" /> Creating...</> : '🚀 Launch Poll'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
