import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { errorMessage } from '../api/client.js';
import Field from '../components/Field.jsx';
import Notice from '../components/Notice.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!identifier.trim() || !password) return setError('Enter your username or email and password.');
    setBusy(true);
    try { await login(identifier, password); navigate('/employees', { replace: true }); }
    catch (requestError) { setError(errorMessage(requestError)); }
    finally { setBusy(false); }
  }
  return (
    <div className="auth-page">
      <div className="auth-intro"><Link className="brand" to="/login"><span className="brand-mark">T</span><span>team<span className="brand-light">desk</span></span></Link><div className="auth-copy"><span className="eyebrow">YOUR PEOPLE, IN ONE PLACE</span><h1>A calmer way to manage your team.</h1><p>Keep employee details organized, searchable, and right where your work happens.</p><div className="auth-stat"><span className="stat-icon">✦</span><span>Secure employee workspace<br /><small>Private to your account</small></span></div></div><span className="auth-footnote">Employee workspace · COMP3123</span></div>
      <main className="auth-panel"><div className="auth-form-wrap"><span className="eyebrow">WELCOME BACK</span><h2>Sign in to TeamDesk</h2><p className="muted">Use your username or email to continue.</p>{location.state?.notice && <Notice kind="success">{location.state.notice}</Notice>}<Notice>{error}</Notice><form onSubmit={submit} noValidate><Field label="Username or email" name="identifier" autoComplete="username" placeholder="you@example.com" value={identifier} onChange={(event) => setIdentifier(event.target.value)} required /><Field label="Password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required /><button className="button button-primary button-full" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}<span aria-hidden="true">→</span></button></form><p className="auth-switch">New to TeamDesk? <Link to="/signup">Create an account</Link></p></div></main>
    </div>
  );
}
