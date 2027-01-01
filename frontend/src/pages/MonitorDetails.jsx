import { useParams } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { useApi } from '../api.js';
import { Loading, ErrorBox, StatusBadge } from '../components/ui.jsx';

export default function MonitorDetails() {
  const { id } = useParams();
  const monitor = useApi(`/monitors/${id}`);
  const history = useApi(`/monitors/${id}/history`);
  if (!monitor.data || !history.data) return monitor.error ? <ErrorBox message={monitor.error} /> : <Loading />;
  const m = monitor.data;
  const { checks, uptime } = history.data;
  const points = [...checks].reverse().map((c) => ({ time: new Date(c.checkedAt).toLocaleTimeString(), ms: c.responseTime }));
  return (
    <>
      <h1>{m.name} <StatusBadge monitor={m} /></h1>
      <p className="muted">{m.method} {m.url}, every {m.interval} seconds</p>
      <p>Uptime in the last 24 hours: <strong>{uptime == null ? 'no data yet' : `${uptime}%`}</strong></p>
      <h2>Response time (ms)</h2>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={points}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" minTickGap={40} />
          <YAxis />
          <Tooltip />
          <Line dataKey="ms" stroke="#2447d8" dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <h2>Recent checks</h2>
      <div className="scroll">
        <table>
          <thead><tr><th>Time</th><th>Status</th><th>Code</th><th>Response</th><th>Error</th></tr></thead>
          <tbody>{checks.map((c) => (
            <tr key={c._id}><td>{new Date(c.checkedAt).toLocaleString()}</td><td><StatusBadge monitor={c} /></td><td>{c.statusCode ?? '–'}</td><td>{c.responseTime} ms</td><td>{c.error}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
