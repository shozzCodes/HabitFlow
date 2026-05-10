import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import HabitGrid from '../components/HabitGrid';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const QUOTES = [
  'Small habits make big changes.',
  'Consistency is the key to mastery.',
  'Every day is a fresh start.',
  'Progress, not perfection.',
  'Build the life you want, one habit at a time.',
];

function daysInMonth(m, y) { return new Date(y, m + 1, 0).getDate(); }

export default function TrackerPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year,  setYear]  = useState(now.getFullYear());
  const [habits,  setHabits]  = useState([]);
  const [entries, setEntries] = useState({});
  const [sleep,   setSleep]   = useState({});
  const [notes,   setNotes]   = useState('');
  const [loading, setLoading] = useState(true);
  const notesTimer = useRef(null);
  const days = daysInMonth(month, year);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = { month, year };
      const [hRes, eRes, sRes, nRes] = await Promise.all([
        api.get('/habits'),
        api.get('/habits/entries', { params }),
        api.get('/sleep', { params }),
        api.get('/notes', { params }),
      ]);
      setHabits(hRes.data.habits);

      const eMap = {};
      eRes.data.entries.forEach(e => {
        const day = parseInt(e.entry_date.split('-')[2]);
        eMap[`${e.habit_id}-${day}`] = !!e.completed;
      });
      setEntries(eMap);

      const sMap = {};
      sRes.data.sleep.forEach(s => {
        const day = parseInt(s.sleep_date.split('-')[2]);
        sMap[day] = parseFloat(s.hours);
      });
      setSleep(sMap);
      setNotes(nRes.data.note?.content || '');
    } catch (err) {
      toast.error('Failed to load data — is the backend running?');
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const toDateStr = (day) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const handleToggleEntry = async (habitId, day) => {
    const key = `${habitId}-${day}`;
    const newVal = !entries[key];
    setEntries(e => ({ ...e, [key]: newVal }));
    try {
      await api.post('/habits/entries/toggle', { habit_id: habitId, entry_date: toDateStr(day) });
    } catch {
      setEntries(e => ({ ...e, [key]: !newVal }));
      toast.error('Failed to save');
    }
  };

  const handleToggleSleep = async (hrs, day) => {
    const prev = sleep[day];
    const newHrs = prev === hrs ? null : hrs;
    setSleep(s => ({ ...s, [day]: newHrs }));
    try {
      await api.post('/sleep', { sleep_date: toDateStr(day), hours: newHrs });
    } catch {
      setSleep(s => ({ ...s, [day]: prev }));
      toast.error('Failed to save sleep');
    }
  };

  const handleAddHabit = async () => {
    try {
      const { data } = await api.post('/habits', { name: 'New Habit' });
      setHabits(h => [...h, data.habit]);
      toast.success('Habit added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add habit');
    }
  };

  const handleDeleteHabit = async (id) => {
    setHabits(h => h.filter(x => x.id !== id));
    try {
      await api.delete(`/habits/${id}`);
      toast.success('Habit removed');
    } catch {
      toast.error('Failed to delete'); loadAll();
    }
  };

  const handleRenameHabit = async (id, name) => {
    setHabits(h => h.map(x => x.id === id ? { ...x, name } : x));
    try {
      await api.put(`/habits/${id}`, { name });
    } catch {
      toast.error('Failed to rename'); loadAll();
    }
  };

  const handleNotesChange = (content) => {
    setNotes(content);
    clearTimeout(notesTimer.current);
    notesTimer.current = setTimeout(async () => {
      try { await api.put('/notes', { month, year, content }); } catch {}
    }, 800);
  };

  return (
    <div className="page-content">
      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, marginBottom: '1.5rem', alignItems: 'stretch', flexWrap: 'wrap' }}>
        <div className="card" style={{ marginBottom: 0, display: 'flex', gap: 14, alignItems: 'center', padding: '10px 16px', flex: 1, minWidth: 260 }}>
          <div>
            <div className="form-label" style={{ marginBottom: 3 }}>Month</div>
            <select className="form-input" style={{ padding: '5px 8px' }} value={month} onChange={e => setMonth(+e.target.value)}>
              {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
            </select>
          </div>
          <div>
            <div className="form-label" style={{ marginBottom: 3 }}>Year</div>
            <select className="form-input" style={{ padding: '5px 8px' }} value={year} onChange={e => setYear(+e.target.value)}>
              {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
        <div style={{
          padding: '10px 16px', background: 'var(--accent-bg)', borderRadius: 12,
          border: '1px solid var(--accent)', color: 'var(--accent)', fontSize: 12.5,
          fontStyle: 'italic', display: 'flex', alignItems: 'center', maxWidth: 260,
        }}>
          "{QUOTES[now.getDay() % QUOTES.length]}"
        </div>
      </div>

      {loading ? (
        <div className="loading-wrap"><div className="spinner" /></div>
      ) : (
        <HabitGrid
          habits={habits} entries={entries} sleep={sleep}
          month={month} year={year} days={days} notes={notes}
          onToggleEntry={handleToggleEntry}
          onToggleSleep={handleToggleSleep}
          onAddHabit={handleAddHabit}
          onDeleteHabit={handleDeleteHabit}
          onRenameHabit={handleRenameHabit}
          onNotesChange={handleNotesChange}
        />
      )}
    </div>
  );
}
