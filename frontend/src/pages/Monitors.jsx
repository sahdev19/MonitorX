import { useState } from 'react';
import { Pause, Play, Pencil, Trash2 } from 'lucide-react';
import { api, errorText, useApi } from '../api.js';
import { Loading, ErrorBox, MonitorCard } from '../components/ui.jsx';

const empty = { name: '', url: '', method: 'GET', interval: 60 };

export default function Monitors() {
  const { data, error, reload } = useApi('/monitors');
  const [form, setForm] = useState(empty);
  const [formError, setFormError] = useState('');
  const field = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  async function act(request) {
    setFormError('');
    try { await request(); await reload(); return true; } catch (e) { setFormError(errorText(e)); return false; }
  }
  async function save(e) {
    e.preventDefault();
    const ok = await act(() => (form._id ? api.put(`/monitors/${form._id}`, form) : api.post('/monitors', form)));
    if (ok) setForm(empty);
  }
  return (
    <>
      <h1>Monitors</h1>
      <form className="monitor-form" onSubmit={save}>
        <label>Name<input required {...field('name')} /></label>
        <label className="wide">URL<input type="url" required placeholder="https://api.github.com" {...field('url')} /></label>
        <label>Method<select {...field('method')}><option>GET</option><option>HEAD</option></select></label>
        <label>Interval (seconds)<input type="number" min="30" max="3600" required {...field('interval')} /></label>
        <button className="primary">{form._id ? 'Save changes' : 'Add monitor'}</button>
        {form._id && <button type="button" onClick={() => setForm(empty)}>Cancel</button>}
      </form>
      <ErrorBox message={formError || error} />
      {!data ? <Loading /> : data.map((m) => (
        <MonitorCard key={m._id} monitor={m}>
          <div className="actions">
            <button aria-label={m.isActive ? 'Pause' : 'Resume'} onClick={() => act(() => api.patch(`/monitors/${m._id}/${m.isActive ? 'pause' : 'resume'}`))}>
              {m.isActive ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button aria-label="Edit" onClick={() => setForm(m)}><Pencil size={16} /></button>
            <button aria-label="Delete" onClick={() => window.confirm(`Delete ${m.name}?`) && act(() => api.delete(`/monitors/${m._id}`))}><Trash2 size={16} /></button>
          </div>
        </MonitorCard>
      ))}
    </>
  );
}
