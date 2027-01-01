import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

export const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((r) => r, (err) => {
  if (err.response?.status === 401 && !err.config.url.startsWith('/auth/')) {
    localStorage.removeItem('token');
    window.location.assign('/login');
  }
  return Promise.reject(err);
});
export const errorText = (err) => err.response?.data?.message || 'Cannot reach the server';

// Loads a URL and refreshes it every 10 seconds
export function useApi(url) {
  const [state, setState] = useState({ data: null, error: '' });
  const reload = useCallback(() => api.get(url)
    .then((r) => setState({ data: r.data.data, error: '' }))
    .catch((e) => setState((s) => ({ ...s, error: errorText(e) }))), [url]);
  useEffect(() => {
    reload();
    const timer = setInterval(reload, 10000);
    return () => clearInterval(timer);
  }, [reload]);
  return { ...state, reload };
}
