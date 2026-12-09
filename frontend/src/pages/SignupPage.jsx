import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { errorMessage } from '../api/client.js';
import Field from '../components/Field.jsx';
import Notice from '../components/Notice.jsx';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
  function validate() {
    if (!/^[A-Za-z0-9_]{3,50}$/.test(form.username.trim())) return 'Username must be 3–50 letters, numbers, or underscores.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Enter a valid email address.';
    if (form.password.length < 8 || !/[a-z]/.test(form.password) || !/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password) || new TextEncoder().encode(form.password).length > 72) return 'Password must be 8–72 bytes and include uppercase, lowercase, and a number.';
    return '';
  }
  async function submit(event) {
    event.preventDefault();
    const message = validate();
    setError(message);
    if (message) return;
    setBusy(true);
    try { await signup({ username: form.username.trim(), email: form.email.trim(), password: form.password }); navigate('/login', { replace: true, state: { notice: 'Account created. Sign in to continue.' } }); }
    catch (requestError) { setError(errorMessage(requestError)); }
    finally { setBusy(false); }
  }
  return (
    <div className="auth-page">
      <div className="auth-intro"><Link className="brand" to="/login"><span className="brand-mark">T</span><span>team<span className="brand-light">desk</span></span></Link><div className="auth-copy"><span className="eyebrow">A BETTER TEAM WORKFLOW</span><h1>Make the people side feel simple.</h1><p>Create your private workspace and keep employee information easy to manage.</p><div className="auth-stat"><span className="stat-icon">✓</span><span>Built for your team<br /><small>Your records stay yours</small></span></div></div><span className="auth-footnote">Employee workspace · COMP3123</span></div>
      <main className="auth-panel"><div className="auth-form-wrap"><span className="eyebrow">GET STARTED</span><h2>Create your account</h2><p className="muted">A few details and you’re ready to go.</p><Notice>{error}</Notice><form onSubmit={submit} noValidate><Field label="Username" name="username" autoComplete="username" placeholder="team_lead" value={form.username} onChange={change} hint="3–50 letters, numbers, or underscores." /><Field label="Email address" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={change} /><Field label="Password" name="password" type="password" autoComplete="new-password" placeholder="Create a strong password" value={form.password} onChange={change} hint="At least 8 characters; uppercase, lowercase, and a number." /><button className="button button-primary button-full" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}<span aria-hidden="true">→</span></button></form><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></div></main>
    </div>
  );
}
