import { Link } from 'react-router-dom';
import { useApi } from '../api.js';
import { Loading, ErrorBox, MonitorCard } from '../components/ui.jsx';

export default function Dashboard() {
  const stats = useApi('/dashboard/stats');
  const monitors = useApi('/monitors');
  if (!stats.data || !monitors.data) return stats.error ? <ErrorBox message={stats.error} /> : <Loading />;
  const s = stats.data;
  const down = monitors.data.filter((m) => m.isActive && m.status === 'DOWN');
  const recovered = monitors.data.filter((m) => m.isActive && m.status === 'UP' && Date.now() - new Date(m.recoveredAt || 0) < 3600000);
  const tiles = [
    ['Total APIs', s.total], ['Active', s.active], ['Up', s.up], ['Down', s.down],
    ['Avg response (24h)', s.avgResponseTime == null ? '–' : `${s.avgResponseTime} ms`],
    ['Uptime (24h)', s.uptime == null ? '–' : `${s.uptime}%`],
  ];
  return (
    <>
      <h1>Dashboard</h1>
      <ErrorBox message={stats.error || monitors.error} />
      {down.map((m) => <p key={m._id} className="error" role="alert">{m.name} is down</p>)}
      {recovered.map((m) => <p key={m._id} className="ok">{m.name} recovered at {new Date(m.recoveredAt).toLocaleTimeString()}</p>)}
      <dl className="tiles">{tiles.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <h2>Monitoring overview</h2>
      {monitors.data.map((m) => <MonitorCard key={m._id} monitor={m} />)}
      {!monitors.data.length && <p><Link to="/monitors">Add your first monitor</Link></p>}
    </>
  );
}
