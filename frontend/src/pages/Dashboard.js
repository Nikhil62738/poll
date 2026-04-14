import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { pollsAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const timeLeft = (expiresAt) => {
  const diff = new Date(expiresAt) - new Date();
  if (diff <= 0) return 'Expired';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (d > 0) return `${d}d ${h}h left`;
  if (h > 0) return `${h}h ${m}m left`;
  return `${m}m left`;
};

export default function Dashboard() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    pollsAPI.getAll()
      .then(r => setPolls(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = polls.filter(p => {
    const expired = new Date() > new Date(p.expiresAt);
    if (filter === 'active') return !expired;
    if (filter === 'expired') return expired;
    if (filter === 'mine') return p.createdBy?._id === user?.id;
    return true;
  });

  if (loading) return <div className="page-loader"><div className="spinner" /><span>Loading polls...</span></div>;

  return (
    <div className="container fade-in">
      <div className="flex-between mb-3" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Active Polls</h1>
          <p className="text-muted text-sm">{polls.length} polls · Cast your vote</p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => navigate('/create')}>
          ➕ Create Poll
        </button>
      </div>

      <div className="tabs" style={{ maxWidth: '400px' }}>
        {['all', 'active', 'expired', 'mine'].map(f => (
          <button key={f} className={`tab-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗳️</div>
          <h3>No polls found</h3>
          <p>Be the first to create a poll and get people voting!</p>
          <button className="btn btn-primary mt-2" onClick={() => navigate('/create')}>Create first poll</button>
        </div>
      ) : (
        <div className="poll-grid">
          {filtered.map(poll => {
            const total = poll.options?.reduce((s, o) => s + o.votes, 0) || 0;
            const expired = new Date() > new Date(poll.expiresAt);
            const hasVoted = poll.voters?.includes(user?.id);
            const topOption = poll.options?.reduce((a, b) => a.votes > b.votes ? a : b, poll.options[0]);
            return (
              <div key={poll._id} className="poll-card" onClick={() => navigate(`/poll/${poll._id}`)}>
                <div className="flex-between mb-2" style={{ alignItems: 'flex-start' }}>
                  <span className={`badge ${expired ? 'badge-expired' : 'badge-active'}`}>
                    {expired ? '⏱ Expired' : '🟢 Live'}
                  </span>
                  {hasVoted && <span className="badge badge-votes">✓ Voted</span>}
                </div>
                <p className="poll-question">{poll.question}</p>
                {total > 0 && topOption && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                      Leading: <strong style={{ color: 'var(--text-secondary)' }}>{topOption.text}</strong>
                    </div>
                    <div className="progress-bar-wrap">
                      <div className="progress-bar-fill leading" style={{ width: `${(topOption.votes / total) * 100}%` }} />
                    </div>
                  </div>
                )}
                <div className="poll-meta">
                  <span>🗳️ {total} vote{total !== 1 ? 's' : ''}</span>
                  <span>📋 {poll.options?.length} options</span>
                  <span>⏰ {timeLeft(poll.expiresAt)}</span>
                  <span>👤 {poll.createdBy?.name}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
