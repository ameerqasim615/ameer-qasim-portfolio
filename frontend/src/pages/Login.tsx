import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, User, Eye, EyeOff, ShieldCheck, ArrowLeft } from 'lucide-react';
import { api, TOKEN_KEY } from '../lib/api';
import { useToast, Reveal } from '../components/ui';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const toast = useToast();

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) { setError('Enter your username and password.'); return; }
    setBusy(true); setError('');
    try {
      const r = await api<{ token: string; admin?: { username: string } }>('/api/auth/login', {
        method: 'POST', body: JSON.stringify({ username: username.trim(), password }),
      });
      if (!r.token) throw new Error('Login failed. Please try again.');
      localStorage.setItem(TOKEN_KEY, r.token);
      toast(`Welcome back${r.admin?.username ? `, ${r.admin.username}` : ''}!`);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally { setBusy(false); }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-24">
      <div className="grid-bg absolute inset-0" aria-hidden />
      <div className="absolute left-1/2 top-1/3 h-96 w-[560px] max-w-full -translate-x-1/2 rounded-full bg-violet-600/22 blur-[130px]" aria-hidden />
      <Reveal className="relative w-full max-w-md">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-cyan-300"><ArrowLeft size={15} /> Back to portfolio</Link>
        <form onSubmit={submit} className="ring-grad glass-strong rounded-[2rem] p-8 shadow-2xl sm:p-10" aria-label="Admin login">
          <span className="grad-bg mx-auto flex h-16 w-16 items-center justify-center rounded-3xl text-white shadow-xl shadow-violet-600/50"><ShieldCheck size={30} /></span>
          <h1 className="mt-6 text-center font-display text-3xl font-bold text-white">Admin <span className="grad-text">Login</span></h1>
          <p className="mt-2 text-center text-sm text-slate-400">Sign in to manage Ameer Qasim's portfolio.</p>
          {error && <p role="alert" className="mt-5 rounded-xl border border-rose-400/35 bg-rose-400/10 px-4 py-3 text-center text-sm text-rose-200">{error}</p>}
          <label className="mt-7 block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Username</span>
            <span className="relative block">
              <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input className="field !pl-10" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus placeholder="Admin username" />
            </span>
          </label>
          <label className="mt-5 block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Password</span>
            <span className="relative block">
              <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input className="field !pl-10 !pr-11" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="Your password" />
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white">
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>
          <button disabled={busy} className="btn-glow grad-bg mt-7 w-full rounded-full px-6 py-3.5 text-sm font-bold text-white disabled:opacity-60">
            {busy ? 'Signing in…' : 'Sign In to Dashboard'}
          </button>
          <p className="mt-5 text-center text-xs text-slate-500">This area is for the site owner only.</p>
        </form>
      </Reveal>
    </main>
  );
}
