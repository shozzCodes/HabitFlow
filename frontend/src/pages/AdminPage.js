import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';

export default function AdminPage() {
  const [stats,   setStats]   = useState(null);
  const [users,   setUsers]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [search,  setSearch]  = useState('');
  const [page,    setPage]    = useState(1);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('users'); // 'users' | 'stats' | 'logs'
  const [logs,    setLogs]    = useState([]);
  const LIMIT = 15;

  const loadStats = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data.stats);
    } catch { toast.error('Failed to load stats'); }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', { params: { search, page, limit: LIMIT } });
      setUsers(data.users);
      setTotal(data.total);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [search, page]);

  const loadLogs = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/logs');
      setLogs(data.logs);
    } catch { toast.error('Failed to load logs'); }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { if (tab === 'users') loadUsers(); }, [tab, loadUsers]);
  useEffect(() => { if (tab === 'logs')  loadLogs();  }, [tab, loadLogs]);

  const toggleUser = async (id, isActive) => {
    try {
      await api.put(`/admin/users/${id}/toggle`);
      toast.success(isActive ? 'User deactivated' : 'User activated');
      loadUsers();
    } catch { toast.error('Action failed'); }
  };

  const deleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      loadUsers(); loadStats();
    } catch { toast.error('Delete failed'); }
  };

  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="page-content">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1.5rem' }}>
        <i className="ti ti-shield" style={{ fontSize: 20, color: 'var(--accent)' }} />
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>Admin Panel</h1>
        <span className="badge badge-green">Secure</span>
      </div>

      {/* Platform stat cards */}
      {stats && (
        <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
          {[
            { num: stats.totalUsers,   lbl: 'Total Users',    icon: 'ti-users',      color: 'var(--blue)' },
            { num: stats.activeUsers,  lbl: 'Active Users',   icon: 'ti-user-check', color: 'var(--accent)' },
            { num: stats.totalHabits,  lbl: 'Total Habits',   icon: 'ti-list-check', color: 'var(--orange)' },
            { num: stats.totalEntries, lbl: 'Total Check-ins',icon: 'ti-circle-check',color: '#a78bfa' },
          ].map(s => (
            <div className="stat-card" key={s.lbl}>
              <i className={`ti ${s.icon}`} style={{ fontSize: 19, color: s.color, display: 'block', marginBottom: 7 }} />
              <div className="stat-num" style={{ color: s.color }}>{s.num}</div>
              <div className="stat-lbl">{s.lbl}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: '1.25rem' }}>
        {[['users','ti-users','Users'],['stats','ti-chart-bar','Platform Stats'],['logs','ti-history','Audit Logs']].map(([t, ic, label]) => (
          <button key={t}
            className={`btn btn-sm${tab === t ? ' btn-primary' : ''}`}
            onClick={() => setTab(t)}>
            <i className={`ti ${ic}`} style={{ fontSize: 13 }} /> {label}
          </button>
        ))}
      </div>

      {/* ── Users tab ──────────────────────────────────── */}
      {tab === 'users' && (
        <div className="card">
          <div className="card-header">
            <span style={{ fontWeight: 500, fontSize: 14.5 }}>All Users ({total})</span>
            <input
              className="form-input"
              style={{ width: 220, padding: '5px 10px' }}
              placeholder="Search by name or email…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          {loading ? (
            <div className="loading-wrap"><div className="spinner" /></div>
          ) : (
            <>
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Habits</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td style={{ fontWeight: 500 }}>{u.name}</td>
                        <td style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{u.email}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className="badge badge-blue">{u.habit_count}</span>
                        </td>
                        <td>
                          <span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>
                            {u.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              className="btn btn-sm btn-ghost"
                              onClick={() => toggleUser(u.id, u.is_active)}
                              style={{ color: u.is_active ? 'var(--orange)' : 'var(--accent)', fontSize: 12 }}
                            >
                              {u.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => deleteUser(u.id, u.name)}
                            >
                              <i className="ti ti-trash" style={{ fontSize: 12 }} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr>
                        <td colSpan={6}>
                          <div className="empty-state"><i className="ti ti-users" />No users found.</div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div style={{ display: 'flex', gap: 6, padding: '0.75rem 1.25rem', justifyContent: 'flex-end' }}>
                  {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      className={`btn btn-sm${page === p ? ' btn-primary' : ''}`}
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── Stats tab ──────────────────────────────────── */}
      {tab === 'stats' && stats && (
        <div className="card">
          <div className="card-header">
            <span style={{ fontWeight: 500, fontSize: 14.5 }}>Platform Statistics</span>
          </div>
          <div className="card-body">
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.07em' }}>New users (last 7 days)</div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color: 'var(--accent)' }}>{stats.newUsers}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Most completed habits</div>
              {stats.topHabits.map((h, i) => (
                <div key={i} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13.5 }}>
                    <span>{h.name}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{h.completions} ✓</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{
                      width: `${Math.min((h.completions / (stats.topHabits[0]?.completions || 1)) * 100, 100)}%`,
                      background: 'var(--accent)',
                    }} />
                  </div>
                </div>
              ))}
              {stats.topHabits.length === 0 && <div className="empty-state"><i className="ti ti-chart-bar" />No data yet.</div>}
            </div>
          </div>
        </div>
      )}

      {/* ── Logs tab ───────────────────────────────────── */}
      {tab === 'logs' && (
        <div className="card">
          <div className="card-header">
            <span style={{ fontWeight: 500, fontSize: 14.5 }}>Audit Logs</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr><th>Admin</th><th>Action</th><th>Target</th><th>Time</th></tr>
              </thead>
              <tbody>
                {logs.map(l => (
                  <tr key={l.id}>
                    <td style={{ fontWeight: 500 }}>{l.admin_name}</td>
                    <td><span className="badge badge-blue">{l.action}</span></td>
                    <td style={{ color: 'var(--muted)', fontSize: 12 }}>{l.target_type} #{l.target_id}</td>
                    <td style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr><td colSpan={4}>
                    <div className="empty-state"><i className="ti ti-history" />No logs yet.</div>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
