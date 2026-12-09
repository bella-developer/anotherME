import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { login, clearError, selectAuth } from '../features/authSlice';
import EsoLogo from '../components/EsoLogo';
import GoogleSignInButton from '../components/GoogleSignInButton';
import IntrovertsBg from '../components/IntrovertsBg';
import { usePageTitle } from '../hooks/usePageTitle';

/* ── Icons ───────────────────────────────────────────────────────────────── */
function IconUser() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  );
}
function IconLock() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  );
}
function IconEyeOff() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );
}
function IconEye() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

/* ── Star ornament ────────────────────────────────────────────────────────── */
function StarDivider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, margin: '6px auto 10px', width: '220px' }}>
      <div style={{ flex: 1, height: '1px', background: 'rgba(200,100,20,0.55)' }} />
      <svg width="20" height="20" viewBox="0 0 20 20" style={{ margin: '0 6px', flexShrink: 0 }}>
        {/* 4-point star */}
        <path d="M10 1 L11.5 8.5 L19 10 L11.5 11.5 L10 19 L8.5 11.5 L1 10 L8.5 8.5 Z" fill="#e8600a"/>
      </svg>
      <div style={{ flex: 1, height: '1px', background: 'rgba(200,100,20,0.55)' }} />
    </div>
  );
}

/* ── Component ────────────────────────────────────────────────────────────── */
export default function Login() {
  usePageTitle('Sign In');
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const { isAuthenticated, loading, error } = useSelector(selectAuth);
  const [searchParams] = useSearchParams();

  const [form, setForm]               = useState({ username: '', password: '' });
  const [showPass, setShowPass]       = useState(false);
  const [oauthError, setOauthError]   = useState('');

  useEffect(() => {
    const e = searchParams.get('error');
    if (e) { setOauthError(decodeURIComponent(e)); setTimeout(() => setOauthError(''), 10000); }
  }, [searchParams]);

  useEffect(() => { if (isAuthenticated) navigate('/home', { replace: true }); }, [isAuthenticated, navigate]);
  useEffect(() => () => dispatch(clearError()), [dispatch]);

  const onChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.username || !form.password) return;
    try { await dispatch(login(form)).unwrap(); navigate('/home', { replace: true }); } catch {}
  };

  const valid = form.username.trim() && form.password;

  /* shared input box style */
  const inputBox = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: 1,
    background: '#1a1208',
    border: '1px solid rgba(255,255,255,0.13)',
    borderRadius: '2px',
    padding: '9px 10px',
    minWidth: 0,
  };
  const inputEl = {
    flex: 1,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: 'rgba(255,255,255,0.55)',
    fontSize: '12px',
    fontFamily: "'Courier New', Courier, monospace",
    letterSpacing: '0.03em',
    minWidth: 0,
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {/* Background */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}><IntrovertsBg /></div>
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'rgba(0,0,0,0.55)' }} />

      {/* Center column */}
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', padding: '40px 16px' }}>

        {/* Logo */}
        <Link to="/" style={{ marginBottom: '20px', opacity: 0.95 }}>
          <EsoLogo className="h-8 w-auto" />
        </Link>

        {/* Title */}
        <h1 style={{
          margin: 0,
          fontSize: '28px',
          fontWeight: 300,
          letterSpacing: '0.35em',
          textTransform: 'uppercase',
          color: '#ffffff',
          fontFamily: 'Georgia, serif',
        }}>
          Sign In
        </h1>

        {/* Orange star + lines */}
        <StarDivider />

        {/* Subtitle */}
        <p style={{
          margin: '0 0 28px',
          fontSize: '10px',
          letterSpacing: '0.28em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.42)',
          fontFamily: "'Courier New', Courier, monospace",
        }}>
          Continue Your Journey
        </p>

        {/* ── Card ── */}
        <div style={{
          width: '100%',
          maxWidth: '380px',
          background: '#0f0b06',
          border: '1px solid rgba(255,255,255,0.14)',
          borderRadius: '2px',
          padding: '28px 28px 22px',
        }}>

          {/* Error */}
          {(oauthError || error) && (
            <div style={{ marginBottom: '16px', padding: '8px 12px', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.25)', borderRadius: '2px' }}>
              <p style={{ margin: 0, fontSize: '11px', color: '#f87171', fontFamily: 'monospace' }}>
                {oauthError || 'Invalid username or password'}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* USERNAME row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
              <span style={{
                width: '78px', flexShrink: 0,
                fontSize: '11px', fontWeight: 700,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.88)',
                fontFamily: "'Courier New', Courier, monospace",
              }}>
                Username
              </span>
              <div style={inputBox}>
                <span style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}><IconUser /></span>
                <input
                  name="username" type="text" autoComplete="username" required
                  value={form.username} onChange={onChange}
                  placeholder="enter username" disabled={loading}
                  style={inputEl}
                />
              </div>
            </div>

            {/* PASSWORD row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '8px' }}>
              <span style={{
                width: '78px', flexShrink: 0,
                fontSize: '11px', fontWeight: 700,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.88)',
                fontFamily: "'Courier New', Courier, monospace",
              }}>
                Password
              </span>
              <div style={inputBox}>
                <span style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}><IconLock /></span>
                <input
                  name="password" type={showPass ? 'text' : 'password'}
                  autoComplete="current-password" required
                  value={form.password} onChange={onChange}
                  placeholder="enter password" disabled={loading}
                  style={{ ...inputEl }}
                />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'rgba(255,255,255,0.35)', flexShrink: 0, display: 'flex', alignItems: 'center' }}
                  aria-label={showPass ? 'Hide' : 'Show'}>
                  {showPass ? <IconEyeOff /> : <IconEye />}
                </button>
              </div>
            </div>

            {/* Forgot password */}
            <div style={{ textAlign: 'right', marginBottom: '18px' }}>
              <Link to="/forgot-password" style={{
                fontSize: '10.5px', color: 'rgba(255,255,255,0.35)',
                fontFamily: "'Courier New', monospace",
                fontStyle: 'italic', textDecoration: 'none',
                letterSpacing: '0.02em',
              }}
                onMouseEnter={e => e.target.style.color = 'rgba(255,255,255,0.65)'}
                onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.35)'}>
                Forgot password?
              </Link>
            </div>

            {/* SIGN IN button */}
            <button
              type="submit" disabled={loading}
              style={{
                width: '100%',
                padding: '11px',
                background: '#1c1008',
                border: `1px solid ${valid && !loading ? '#d4580a' : 'rgba(200,100,20,0.3)'}`,
                borderRadius: '2px',
                color: valid && !loading ? '#ffffff' : 'rgba(255,255,255,0.3)',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                fontFamily: "'Courier New', Courier, monospace",
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'border-color 0.2s, background 0.2s',
              }}
              onMouseEnter={e => { if (valid && !loading) e.currentTarget.style.background = '#261508'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#1c1008'; }}
            >
              {loading
                ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <svg style={{ animation: 'spin 1s linear infinite', width: 14, height: 14 }} viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25"/>
                      <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Signing in
                  </span>
                : 'Sign In'
              }
            </button>
          </form>

          {/* OR divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '18px 0' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
            <span style={{ fontSize: '10px', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace', textTransform: 'uppercase' }}>or</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
          </div>

          {/* Google button */}
          <GoogleSignInButton text="Sign in with Google" action="login" />

          {/* Footer */}
          <p style={{
            margin: '18px 0 0',
            textAlign: 'center',
            fontSize: '11px',
            color: 'rgba(255,255,255,0.38)',
            fontFamily: "'Courier New', Courier, monospace",
          }}>
            No account?{' '}
            <Link to="/register"
              style={{ color: '#d4580a', fontWeight: 700, textDecoration: 'none', letterSpacing: '0.08em', textTransform: 'uppercase' }}
              onMouseEnter={e => e.target.style.color = '#f06520'}
              onMouseLeave={e => e.target.style.color = '#d4580a'}>
              Create One
            </Link>
          </p>
        </div>

        {/* Privacy Policy */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '32px', width: '100%', maxWidth: '380px' }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(200,100,20,0.35)' }} />
          <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.35)', fontFamily: "'Courier New', monospace", whiteSpace: 'nowrap' }}>
            Read our{' '}
            <Link to="/privacy"
              style={{ color: '#d4580a', textDecoration: 'underline', textUnderlineOffset: '3px' }}
              onMouseEnter={e => e.target.style.color = '#f06520'}
              onMouseLeave={e => e.target.style.color = '#d4580a'}>
              Privacy Policy
            </Link>
          </p>
          <div style={{ flex: 1, height: '1px', background: 'rgba(200,100,20,0.35)' }} />
        </div>

      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
