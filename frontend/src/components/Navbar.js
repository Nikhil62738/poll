import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <button className="navbar-brand" onClick={() => navigate('/')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
        <span>⚡</span> VoteAI
      </button>

      <div className="navbar-links">
        <button className={`nav-link ${isActive('/')}`} onClick={() => navigate('/')}>
          🗳️ <span>Polls</span>
        </button>
        <button className={`nav-link ${isActive('/create')}`} onClick={() => navigate('/create')}>
          ➕ <span>Create</span>
        </button>
        {isAdmin && (
          <button className={`nav-link ${isActive('/admin')}`} onClick={() => navigate('/admin')}>
            🛡️ <span>Admin</span>
          </button>
        )}

        <div className="nav-user">
          <div className="nav-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <span style={{ color: 'var(--text-secondary)' }}>{user?.name}</span>
          {isAdmin && <span className="badge badge-admin" style={{ padding: '0.1rem 0.5rem' }}>Admin</span>}
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Out</button>
        </div>
      </div>
    </nav>
  );
}
