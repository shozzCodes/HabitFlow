import { NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { dark, toggleDark } = useTheme();
  return (
    <nav className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span className="nav-logo">HabitFlow</span>
        <span className="badge badge-green" style={{ fontSize: 10 }}>beta</span>
      </div>

      <div className="nav-links">
        <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
          <i className="ti ti-table" /> <span>Tracker</span>
        </NavLink>
        <NavLink to="/analytics" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
          <i className="ti ti-chart-bar" /> <span>Analytics</span>
        </NavLink>
      </div>

      <button className="btn btn-ghost btn-sm btn-icon" onClick={toggleDark} title="Toggle theme">
        <i className={`ti ${dark ? 'ti-sun' : 'ti-moon'}`} style={{ fontSize: 15 }} />
        <span style={{ fontSize: 13 }}>{dark ? 'Light' : 'Dark'}</span>
      </button>
    </nav>
  );
}
