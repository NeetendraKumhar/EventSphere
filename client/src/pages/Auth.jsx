import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { errMsg } from '../api';

export default function Auth({ mode }) {
  const signup = mode === 'signup';
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', isAdmin: false });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setErr('');
    setF(prev => ({ ...prev, password: '', isAdmin: false }));
  }, [mode]);

  const set = k => e => setF({
    ...f,
    [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
  });

  const submit = async e => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const payload = signup
        ? {
            name: f.name.trim(),
            email: f.email.trim(),
            password: f.password,
            isAdmin: f.isAdmin,
            role: f.isAdmin ? 'admin' : 'user',
          }
        : { email: f.email.trim(), password: f.password };
      await (signup ? register(payload) : login(payload));
      nav('/');
    } catch (x) {
      setErr(errMsg(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel narrow auth-panel" onSubmit={submit}>
      <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
      {signup && (
        <label>
          Full name
          <input value={f.name} onChange={set('name')} placeholder="Jane Doe" required />
        </label>
      )}
      <label>
        Email
        <input type="email" value={f.email} onChange={set('email')} placeholder="you@example.com" required />
      </label>
      <label>
        Password
        <input
          type="password"
          minLength={6}
          value={f.password}
          onChange={set('password')}
          placeholder={signup ? 'At least 6 characters' : 'Enter your password'}
          required
        />
      </label>
      {signup && (
        <label className="role-check">
          <input type="checkbox" checked={f.isAdmin} onChange={set('isAdmin')} />
          <span>Register as Admin</span>
        </label>
      )}
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn btn-full" disabled={busy}>
        {busy ? (signup ? 'Creating account…' : 'Logging in…') : (signup ? 'Sign up' : 'Log in')}
      </button>
      <p className="muted auth-foot">
        {signup
          ? <>Already have an account? <Link to="/login">Log in</Link></>
          : <>Don&apos;t have an account? <Link to="/signup">Sign up</Link></>}
      </p>
    </form>
  );
}
