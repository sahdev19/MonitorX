import { Link, NavLink, Outlet } from 'react-router-dom';
import { Activity, Gauge, List, LogOut } from 'lucide-react';
import { api } from '../api.js';

export const Loading = () => <p className="muted">Loading…</p>;
export const ErrorBox = ({ message }) => (message ? <p className="error" role="alert">{message}</p> : null);
export const StatusBadge = ({ monitor }) => {
  const status = monitor.isActive === false ? 'PAUSED' : monitor.status;
  return <span className={`badge ${status}`}>{status}</span>;
};

export function MonitorCard({ monitor, children }) {
  return (
    <article className={`card ${monitor.isActive ? monitor.status : 'PAUSED'}`}>
      <div>
        <Link to={`/monitors/${monitor._id}`}><strong>{monitor.name}</strong></Link>
        <p className="muted">{monitor.url}</p>
      </div>
      <span>{monitor.lastResponseTime != null ? `${monitor.lastResponseTime} ms` : 'Not checked yet'}</span>
      <StatusBadge monitor={monitor} />
      {children}
    </article>
  );
}

function Navbar() {
  const logout = async () => {
    await api.post('/auth/logout').catch(() => {});
    localStorage.removeItem('token');
    window.location.assign('/login');
  };
  return (
    <header>
      <strong><Activity size={20} /> MonitorX</strong>
      <button onClick={logout}><LogOut size={16} /> Log out</button>
    </header>
  );
}
const Sidebar = () => (
  <nav>
    <NavLink to="/" end><Gauge size={16} /> Dashboard</NavLink>
    <NavLink to="/monitors"><List size={16} /> Monitors</NavLink>
  </nav>
);
export const Layout = () => (<><Navbar /><div className="shell"><Sidebar /><main><Outlet /></main></div></>);
