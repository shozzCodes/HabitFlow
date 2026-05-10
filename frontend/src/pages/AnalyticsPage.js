import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import api from '../utils/api';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function ProgressRing({ pct, color = 'var(--accent)', size = 96 }) {
  const r = size / 2 - 9;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth={8} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={8}
        strokeDasharray={circ.toFixed(1)} strokeDashoffset={offset.toFixed(1)} strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central"
        fill="var(--text)" fontSize={14} fontWeight={600} fontFamily="var(--font-mono)">
        {pct}%
      </text>
    </svg>
  );
}

export default function AnalyticsPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year,  setYear]  = useState(now.getFullYear());
  const [data,  setData]  = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/analytics', { params: { month, year } });
      setData(res.analytics);
    } catch {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  const barData = data?.habits.map(h => ({
    name: h.name.length > 12 ? h.name.slice(0, 12) + '…' : h.name,
    pct: h.percentage,
    streak: h.currentStreak,
  })) || [];

  return (
    <div className="page-content">
      <div style={{ display: 'flex', gap: 12, marginBottom: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <select className="form-input" style={{ width: 'auto' }} value={month} onChange={e => setMonth(+e.target.value)}>
          {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
        </select>
        <select className="form-input" style={{ width: 'auto' }} value={year} onChange={e => setYear(+e.target.value)}>
          {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <span style={{ fontSize: 13, color: 'var(--muted)' }}>Analytics — {MONTHS[month]} {year}</span>
      </div>

      {loading && <div className="loading-wrap"><div className="spinner" /></div>}

      {!loading && data && (
        <>
          <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
            {[
              { num: `${data.overallCompletion}%`, lbl: 'Overall Completion', icon: 'ti-chart-pie',  color: 'var(--accent)' },
              { num: data.totalHabits,              lbl: 'Active Habits',      icon: 'ti-list-check', color: 'var(--blue)' },
              { num: data.bestStreak,               lbl: 'Best Streak',        icon: 'ti-flame',      color: 'var(--orange)' },
              { num: data.avgSleep ? `${data.avgSleep}h` : '—', lbl: 'Avg Sleep', icon: 'ti-moon',   color: '#a78bfa' },
            ].map(s => (
              <div className="stat-card" key={s.lbl}>
                <i className={`ti ${s.icon}`} style={{ fontSize: 20, color: s.color, display: 'block', marginBottom: 8 }} />
                <div className="stat-num" style={{ color: s.color }}>{s.num}</div>
                <div className="stat-lbl">{s.lbl}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <span style={{ fontWeight: 500, fontSize: 14.5 }}>Monthly Overview</span>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>{data.daysElapsed} days tracked</span>
            </div>
            <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap' }}>
              <ProgressRing pct={data.overallCompletion} size={100} />
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Month completion</div>
                <div className="progress-track" style={{ marginBottom: 14 }}>
                  <div className="progress-fill" style={{ width: `${data.overallCompletion}%`, background: 'var(--accent)' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13, color: 'var(--muted)' }}>
                  <span>Days elapsed: <strong style={{ color: 'var(--text)' }}>{data.daysElapsed}</strong></span>
                  <span>Avg sleep: <strong style={{ color: 'var(--blue)' }}>{data.avgSleep || '—'} hrs</strong></span>
                </div>
              </div>
            </div>
          </div>

          {barData.length > 0 && (
            <div className="card">
              <div className="card-header"><span style={{ fontWeight: 500, fontSize: 14.5 }}>Habit Completion %</span></div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--muted)' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--muted)' }} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                      formatter={v => [`${v}%`, 'Completion']}
                    />
                    <Bar dataKey="pct" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {barData.length > 0 && (
            <div className="card">
              <div className="card-header"><span style={{ fontWeight: 500, fontSize: 14.5 }}>Current Streaks 🔥</span></div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--muted)' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--muted)' }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                      formatter={v => [`${v} days`, 'Streak']}
                    />
                    <Bar dataKey="streak" fill="var(--orange)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header"><span style={{ fontWeight: 500, fontSize: 14.5 }}>Habit Breakdown</span></div>
            <div className="card-body">
              {data.habits.length === 0 && <div className="empty-state"><i className="ti ti-plant-2" />No habits yet.</div>}
              {data.habits.map(h => {
                const color = h.percentage >= 80 ? 'var(--accent)' : h.percentage >= 50 ? 'var(--orange)' : 'var(--red)';
                return (
                  <div key={h.id} style={{ marginBottom: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 13.5 }}>
                      <span style={{ fontWeight: 500 }}>{h.name}</span>
                      <div style={{ display: 'flex', gap: 14 }}>
                        {h.currentStreak > 0 && <span style={{ color: 'var(--orange)' }}>🔥 {h.currentStreak}d</span>}
                        {h.longestStreak > 0 && <span style={{ color: 'var(--muted)', fontSize: 12 }}>best {h.longestStreak}d</span>}
                        <span style={{ color, fontWeight: 500, fontFamily: 'var(--font-mono)' }}>{h.percentage}%</span>
                      </div>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${h.percentage}%`, background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
