import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';

const AuthContext = createContext(null);

function readUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); }
  catch { return null; }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(readUser);
  const navigate = useNavigate();

  function clearSession(redirect = false) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    if (redirect) navigate('/login', { replace: true, state: { notice: 'Your session ended. Please sign in again.' } });
  }

  useEffect(() => {
    const onExpired = () => clearSession(true);
    window.addEventListener('session:expired', onExpired);
    return () => window.removeEventListener('session:expired', onExpired);
  }, [navigate]);

  async function login(identifier, password) {
    const key = identifier.includes('@') ? 'email' : 'username';
    const { data } = await api.post('/user/login', { [key]: identifier.trim(), password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function signup(form) {
    return api.post('/user/signup', form);
  }

  function logout() {
    clearSession();
    navigate('/login', { replace: true });
  }

  const value = useMemo(() => ({ token, user, login, signup, logout }), [token, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
