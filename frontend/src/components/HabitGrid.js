import { useState } from 'react';

const SLEEP_OPTIONS = [9, 8, 7, 6, 5];

export default function HabitGrid({
  habits, entries, sleep, month, year, days,
  onToggleEntry, onToggleSleep, onAddHabit,
  onDeleteHabit, onRenameHabit, notes, onNotesChange,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editVal, setEditVal]     = useState('');
  const now = new Date();
  const dayArr = Array.from({ length: days }, (_, i) => i + 1);

  const startEdit = (h) => { setEditingId(h.id); setEditVal(h.name); };
  const commitEdit = () => {
    if (editVal.trim()) onRenameHabit(editingId, editVal.trim());
    setEditingId(null);
  };

  const isToday = d =>
    now.getDate() === d && now.getMonth() === month && now.getFullYear() === year;

  const getStreak = (habitId) => {
    const todayDay = now.getMonth() === month && now.getFullYear() === year ? now.getDate() : days;
    let s = 0;
    for (let d = todayDay; d >= 1; d--) {
      if (entries[`${habitId}-${d}`]) s++;
      else break;
    }
    return s;
  };

  const getPct = (habitId) => {
    const todayDay = now.getMonth() === month && now.getFullYear() === year ? now.getDate() : days;
    if (!todayDay) return 0;
    let c = 0;
    for (let d = 1; d <= todayDay; d++) if (entries[`${habitId}-${d}`]) c++;
    return Math.round((c / todayDay) * 100);
  };

  return (
    <>
      {/* ── Habit Grid ───────────────────────────────── */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <i className="ti ti-list-check" style={{ fontSize: 17, color: 'var(--accent)' }} />
            <span style={{ fontWeight: 500, fontSize: 14.5 }}>Habits</span>
          </div>
          <button className="btn btn-primary btn-sm" onClick={onAddHabit}>
            <i className="ti ti-plus" style={{ fontSize: 13 }} /> Add Habit
          </button>
        </div>

        <div className="habit-table-wrap">
          <table className="habit-table">
            <thead>
              <tr>
                <th className="col-name">HABITS / DAYS</th>
                {dayArr.map(d => (
                  <th key={d} style={{ width: 27 }}>
                    <span className={isToday(d) ? 'today-col' : ''}>{d}</span>
                  </th>
                ))}
                <th style={{ minWidth: 68 }}>STREAK</th>
                <th style={{ minWidth: 50 }}>DONE</th>
                <th style={{ width: 30 }}></th>
              </tr>
            </thead>
            <tbody>
              {habits.map((h, idx) => {
                const streak = getStreak(h.id);
                const pct    = getPct(h.id);
                return (
                  <tr key={h.id}>
                    <td className="col-name">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <span style={{ color: 'var(--muted)', fontSize: 10, minWidth: 14, fontFamily: 'var(--font-mono)' }}>
                          {idx + 1}.
                        </span>
                        {editingId === h.id ? (
                          <input
                            autoFocus
                            className="inline-edit"
                            value={editVal}
                            onChange={e => setEditVal(e.target.value)}
                            onBlur={commitEdit}
                            onKeyDown={e => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') setEditingId(null); }}
                          />
                        ) : (
                          <span
                            style={{ fontSize: 13.5, cursor: 'text', flex: 1 }}
                            onDoubleClick={() => startEdit(h)}
                            title="Double-click to rename"
                          >
                            {h.name}
                          </span>
                        )}
                      </div>
                    </td>

                    {dayArr.map(d => {
                      const filled = !!entries[`${h.id}-${d}`];
                      return (
                        <td key={d} className="col-day">
                          <div
                            className={`dot${filled ? ' filled' : ''}${isToday(d) ? ' today-col' : ''}`}
                            onClick={() => onToggleEntry(h.id, d)}
                            title={`Day ${d}`}
                          >
                            {filled && <i className="ti ti-check" style={{ fontSize: 10 }} />}
                          </div>
                        </td>
                      );
                    })}

                    <td className="col-stat" style={{ color: streak > 0 ? 'var(--orange)' : 'var(--muted)' }}>
                      {streak > 0 ? `🔥 ${streak}` : '—'}
                    </td>
                    <td className="col-stat" style={{
                      color: pct >= 80 ? 'var(--accent)' : pct >= 50 ? 'var(--orange)' : 'var(--red)'
                    }}>
                      {pct}%
                    </td>
                    <td style={{ textAlign: 'center', paddingRight: 8 }}>
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        style={{ color: 'var(--muted)', padding: '2px 5px', opacity: 0.5 }}
                        onClick={() => onDeleteHabit(h.id)}
                        title="Delete habit"
                      >
                        <i className="ti ti-x" style={{ fontSize: 12 }} />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {habits.length === 0 && (
                <tr>
                  <td colSpan={dayArr.length + 4}>
                    <div className="empty-state">
                      <i className="ti ti-plant-2" />
                      No habits yet — add your first one!
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Sleep Tracker ────────────────────────────── */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <i className="ti ti-moon" style={{ fontSize: 17, color: 'var(--blue)' }} />
            <span style={{ fontWeight: 500, fontSize: 14.5 }}>Sleep Tracker</span>
          </div>
        </div>

        <div className="habit-table-wrap">
          <table className="habit-table">
            <thead>
              <tr>
                <th className="col-name">SLEEP / DAY</th>
                {dayArr.map(d => <th key={d} style={{ width: 27 }}>{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {SLEEP_OPTIONS.map(hrs => (
                <tr key={hrs}>
                  <td className="col-name">
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--blue)', fontWeight: 500 }}>
                      {hrs} hrs
                    </span>
                  </td>
                  {dayArr.map(d => {
                    const active = sleep[d] === hrs;
                    return (
                      <td key={d} className="col-day">
                        <div
                          className={`sleep-dot${active ? ' active' : ''}`}
                          onClick={() => onToggleSleep(hrs, d)}
                          title={`${hrs}hrs - Day ${d}`}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Notes ────────────────────────────────────── */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <i className="ti ti-notes" style={{ fontSize: 17, color: 'var(--muted)' }} />
            <span style={{ fontWeight: 500, fontSize: 14.5 }}>Notes & Reflection</span>
          </div>
          <span style={{ fontSize: 11, color: 'var(--muted)' }}>Auto-saved</span>
        </div>
        <textarea
          style={{
            width: '100%', background: 'none', border: 'none',
            color: 'var(--text)', fontSize: 13.5, resize: 'none',
            outline: 'none', lineHeight: 1.75, padding: '1rem 1.25rem',
            minHeight: 110, fontFamily: 'var(--font-sans)',
          }}
          placeholder="Reflections, observations, what worked this month…"
          value={notes}
          onChange={e => onNotesChange(e.target.value)}
        />
      </div>
    </>
  );
}
