import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend, ArcElement
} from 'chart.js';
import { pollsAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const CHART_COLORS = ['#3b82f6', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b'];

export default function PollDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [poll, setPoll] = useState(null);
  const [insight, setInsight] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [chartType, setChartType] = useState('bar');

  const fetchPoll = useCallback(async () => {
    try {
      const res = await pollsAPI.getById(id);
      setPoll(res.data);
      setInsight(res.data.insight || '');
    } catch {
      toast.error('Poll not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => { fetchPoll(); }, [fetchPoll]);

  const isExpired = poll ? new Date() > new Date(poll.expiresAt) : false;
  const hasVoted = poll?.voters?.includes(user?.id);
  const total = poll?.options?.reduce((s, o) => s + o.votes, 0) || 0;
  const canVote = !isExpired && !hasVoted;
  const maxVotes = poll ? Math.max(...poll.options.map(o => o.votes)) : 0;

  const handleVote = async () => {
    if (selected === null) return toast.error('Please select an option');
    setVoting(true);
    try {
      const res = await pollsAPI.vote(id, selected);
      setPoll(res.data);
      setInsight(res.data.insight || '');
      setSelected(null);
      toast.success('Vote cast! ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to vote');
    } finally {
      setVoting(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /><span>Loading poll...</span></div>;
  if (!poll) return null;

  const chartData = {
    labels: poll.options.map(o => o.text.length > 20 ? o.text.slice(0, 20) + '…' : o.text),
    datasets: [{
      label: 'Votes',
      data: poll.options.map(o => o.votes),
      backgroundColor: CHART_COLORS.slice(0, poll.options.length).map(c => c + 'cc'),
      borderColor: CHART_COLORS.slice(0, poll.options.length),
      borderWidth: 2,
      borderRadius: 8,
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: chartType === 'doughnut', labels: { color: '#94a3b8', font: { family: 'Space Grotesk' } } },
      tooltip: {
        backgroundColor: '#111827',
        borderColor: '#1e293b',
        borderWidth: 1,
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        callbacks: {
          label: (ctx) => ` ${ctx.raw} votes (${total > 0 ? ((ctx.raw / total) * 100).toFixed(1) : 0}%)`
        }
      }
    },
    scales: chartType === 'bar' ? {
      x: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } },
      y: { ticks: { color: '#94a3b8', stepSize: 1 }, grid: { color: '#1e293b' }, beginAtZero: true }
    } : {}
  };

  return (
    <div className="container fade-in" style={{ maxWidth: '800px' }}>
      <button className="btn btn-secondary btn-sm mb-3" onClick={() => navigate('/')}>← Back</button>

      <div className="card mb-3">
        <div className="flex-between mb-2" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className={`badge ${isExpired ? 'badge-expired' : 'badge-active'}`}>
            {isExpired ? '⏱ Expired' : '🟢 Live'}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {hasVoted && <span className="badge badge-votes">✓ You voted</span>}
            <span className="badge badge-votes">🗳️ {total} vote{total !== 1 ? 's' : ''}</span>
          </div>
        </div>

        <h2 style={{ fontSize: '1.4rem', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
          {poll.question}
        </h2>
        <p className="text-sm text-muted">
          By {poll.createdBy?.name} · Expires {new Date(poll.expiresAt).toLocaleString()}
        </p>
      </div>

      {/* Voting options */}
      <div className="card mb-3">
        <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>
          {canVote ? '🗳️ Cast your vote' : '📊 Results'}
        </h3>

        {poll.options.map((opt, i) => {
          const pct = total > 0 ? ((opt.votes / total) * 100).toFixed(1) : 0;
          const isLeading = opt.votes === maxVotes && maxVotes > 0;
          return (
            <div
              key={i}
              className={`vote-option ${canVote && selected === i ? 'selected' : ''} ${!canVote && isLeading ? 'voted-for' : ''} ${!canVote ? 'disabled' : ''}`}
              onClick={() => canVote && setSelected(i)}
            >
              <div className="vote-option-label">
                <span className="vote-option-text">
                  {isLeading && total > 0 && '🏆 '}{opt.text}
                </span>
                <span className="vote-option-pct">{pct}%</span>
              </div>
              <div className="progress-bar-wrap">
                <div
                  className={`progress-bar-fill ${isLeading ? 'leading' : ''}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                {opt.votes} vote{opt.votes !== 1 ? 's' : ''}
              </div>
            </div>
          );
        })}

        {canVote && (
          <button
            className="btn btn-primary btn-lg btn-full mt-2"
            onClick={handleVote}
            disabled={selected === null || voting}
          >
            {voting ? <><span className="spinner" /> Submitting...</> : '✅ Submit Vote'}
          </button>
        )}
        {isExpired && <p className="text-center text-muted text-sm mt-2">This poll has ended.</p>}
        {hasVoted && !isExpired && <p className="text-center text-muted text-sm mt-2">You've already voted in this poll.</p>}
      </div>

      {/* AI Insight */}
      {insight && (
        <div className="ai-insight mb-3">
          <div className="ai-insight-header">
            <span>🤖</span> AI Insight
          </div>
          <p>{insight}</p>
        </div>
      )}

      {/* Charts */}
      {total > 0 && (
        <div className="card">
          <div className="flex-between mb-3">
            <h3 style={{ fontSize: '1rem' }}>📊 Visual Results</h3>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button className={`btn btn-sm ${chartType === 'bar' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setChartType('bar')}>Bar</button>
              <button className={`btn btn-sm ${chartType === 'doughnut' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setChartType('doughnut')}>Doughnut</button>
            </div>
          </div>
          <div style={{ maxHeight: '320px', display: 'flex', justifyContent: 'center' }}>
            {chartType === 'bar'
              ? <Bar data={chartData} options={{ ...chartOptions, maintainAspectRatio: false }} style={{ width: '100%' }} />
              : <Doughnut data={chartData} options={{ ...chartOptions, maintainAspectRatio: true }} style={{ maxWidth: '280px' }} />
            }
          </div>
        </div>
      )}
    </div>
  );
}
