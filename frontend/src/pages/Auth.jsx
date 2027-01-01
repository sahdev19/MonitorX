import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorText } from '../api.js';
import { ErrorBox } from '../components/ui.jsx';

export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = Object.fromEntries(new FormData(e.target));
      const { data } = await api.post(`/auth/${mode}`, body);
      localStorage.setItem('token', data.data.token);
      navigate('/');
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }
  return (
    <form className="auth" onSubmit={submit}>
      <h1>{isRegister ? 'Create your account' : 'Log in to MonitorX'}</h1>
      {isRegister && <label>Name<input name="name" required minLength={2} /></label>}
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" required minLength={8} /></label>
      <ErrorBox message={error} />
      <button className="primary" disabled={busy}>{isRegister ? 'Register' : 'Log in'}</button>
      {isRegister ? <Link to="/login">I already have an account</Link> : <Link to="/register">Create an account</Link>}
    </form>
  );
}
