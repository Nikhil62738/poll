import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function AdminPanel() {
  const [polls, setPolls] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState('polls');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pollsRes, usersRes, statsRes] = await Promise.all([
        adminAPI.getPolls(),
        adminAPI.getUsers(),
        adminAPI.getStats(),
      ]);
      setPolls(pollsRes.data);
      setUsers(usersRes.data);
      setStats(statsRes.data);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this poll permanently?')) return;
    try {
      await adminAPI.deletePoll(id);
      setPolls(polls.filter(p => p._id !== id));
      toast.success('Poll deleted');
    } catch {
      toast.error('Failed to delete poll');
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /><span>Loading admin data...</span></div>;

  return (
    <div className="container fade-in">
      <div className="mb-3">
        <h1 className="page-title">🛡️ Admin Panel</h1>
        <p className="text-muted text-sm">Manage polls, users, and platform activity</p>
      </div>

      {stats && (
        <div className="stats-grid">
          {[
            { label: 'Total Polls', value: stats.totalPolls, icon: '🗳️' },
            { label: 'Active Polls', value: stats.activePolls, icon: '🟢' },
            { label: 'Total Users', value: stats.totalUsers, icon: '👥' },
            { label: 'Total Votes', value: stats.totalVotes, icon: '✅' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="tabs" style={{ maxWidth: '300px' }}>
        <button className={`tab-btn ${tab === 'polls' ? 'active' : ''}`} onClick={() => setTab('polls')}>
          Polls ({polls.length})
        </button>
        <button className={`tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
          Users ({users.length})
        </button>
      </div>

      {tab === 'polls' && (
        <div className="card">
          {polls.length === 0 ? (
            <div className="empty-state"><p>No polls yet</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Question</th>
                    <th>Created by</th>
                    <th>Votes</th>
                    <th>Status</th>
                    <th>Expires</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {polls.map(poll => {
                    const total = poll.options?.reduce((s, o) => s + o.votes, 0) || 0;
                    const expired = new Date() > new Date(poll.expiresAt);
                    return (
                      <tr key={poll._id}>
                        <td style={{ maxWidth: '260px' }}>
                          <span
                            style={{ cursor: 'pointer', color: 'var(--accent)' }}
                            onClick={() => navigate(`/poll/${poll._id}`)}
                          >
                            {poll.question.length > 60 ? poll.question.slice(0, 60) + '…' : poll.question}
                          </span>
                        </td>
                        <td>{poll.createdBy?.name || '—'}</td>
                        <td><span className="badge badge-votes">{total}</span></td>
                        <td>
                          <span className={`badge ${expired ? 'badge-expired' : 'badge-active'}`}>
                            {expired ? 'Expired' : 'Live'}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.8rem' }}>{new Date(poll.expiresAt).toLocaleDateString()}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(poll._id)}>
                            🗑 Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="card">
          {users.length === 0 ? (
            <div className="empty-state"><p>No users yet</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div className="nav-avatar">{u.name?.[0]?.toUpperCase()}</div>
                        {u.name}
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-votes'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
