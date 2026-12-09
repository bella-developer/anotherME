import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { login, clearError, selectAuth } from '../features/authSlice';
import EsoLogo from '../components/EsoLogo';
import GoogleSignInButton from '../components/GoogleSignInButton';
import IntrovertsBg from '../components/IntrovertsBg';
import { usePageTitle } from '../hooks/usePageTitle';

function IconUser() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
}
function IconLock() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}
function IconEyeOff() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;
}
function IconEye() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
}

/* shared styles */
const MONO = "'Courier New', Courier, monospace";
const LABEL = { width: '70px', flexShrink: 0, fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.75)', fontFamily: MONO };
const IBOX  = { display: 'flex', alignItems: 'center', gap: '6px', flex: 1, background: '#0a0a0a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '2px', padding: '6px 8px', minWidth: 0 };
const IEL   = { flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'rgba(255,255,255,0.5)', fontSize: '11px', fontFamily: MONO, minWidth: 0 };
const ICON  = { color: 'rgba(255,255,255,0.28)', flexShrink: 0, display: 'flex' };

export default function Login() {
  usePageTitle('Sign In');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector(selectAuth);
  const [searchParams] = useSearchParams();

  const [form, setForm]         = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [oauthError, setOauthError] = useState('');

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

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}><IntrovertsBg /></div>
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'rgba(0,0,0,0.75)' }} />

      <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', padding: '32px 16px' }}>

        {/* Logo */}
        <Link to="/" style={{ marginBottom: '12px', opacity: 0.7 }}>
          <EsoLogo className="h-6 w-auto" />
        </Link>

        {/* Title */}
        <h1 style={{ margin: '0 0 4px', fontSize: '17px', fontWeight: 300, letterSpacing: '0.4em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.82)', fontFamily: 'Georgia, serif' }}>
          Sign In
        </h1>
        <p style={{ margin: '0 0 16px', fontSize: '9px', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)', fontFamily: MONO }}>
          Continue Your Journey
        </p>

        {/* Card */}
        <div style={{ width: '100%', maxWidth: '320px', background: '#080808', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '3px', padding: '18px 20px 16px' }}>

          {(oauthError || error) && (
            <div style={{ marginBottom: '10px', padding: '6px 10px', background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: '2px' }}>
              <p style={{ margin: 0, fontSize: '10px', color: '#f87171', fontFamily: MONO }}>
                {oauthError || 'Invalid username or password'}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Username */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={LABEL}>Username</span>
              <div style={IBOX}>
                <span style={ICON}><IconUser /></span>
                <input name="username" type="text" autoComplete="username" required
                  value={form.username} onChange={onChange}
                  placeholder="enter username" disabled={loading} style={IEL} />
              </div>
            </div>

            {/* Password */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span style={LABEL}>Password</span>
              <div style={IBOX}>
                <span style={ICON}><IconLock /></span>
                <input name="password" type={showPass ? 'text' : 'password'}
                  autoComplete="current-password" required
                  value={form.password} onChange={onChange}
                  placeholder="enter password" disabled={loading} style={IEL} />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'rgba(255,255,255,0.28)', flexShrink: 0, display: 'flex' }}
                  aria-label={showPass ? 'Hide' : 'Show'}>
                  {showPass ? <IconEyeOff /> : <IconEye />}
                </button>
              </div>
            </div>

            {/* Forgot */}
            <div style={{ textAlign: 'right', marginBottom: '12px' }}>
              <Link to="/forgot-password" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.28)', fontFamily: MONO, fontStyle: 'italic', textDecoration: 'none' }}
                onMouseEnter={e => e.target.style.color = 'rgba(255,255,255,0.55)'}
                onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.28)'}>
                Forgot password?
              </Link>
            </div>

            {/* Submit — tiny compact button, not full width */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button type="submit" disabled={loading}
                style={{
                  padding: '5px 28px',
                  background: valid && !loading ? 'rgba(170,60,8,0.18)' : 'transparent',
                  border: `1px solid ${valid && !loading ? '#b84000' : 'rgba(255,255,255,0.09)'}`,
                  borderRadius: '2px',
                  color: valid && !loading ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.2)',
                  fontSize: '10px', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase',
                  fontFamily: MONO, cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'background 0.15s, border-color 0.15s',
                }}
                onMouseEnter={e => { if (valid && !loading) e.currentTarget.style.background = 'rgba(170,60,8,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = valid && !loading ? 'rgba(170,60,8,0.18)' : 'transparent'; }}
              >
                {loading
                  ? <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg style={{ animation: 'spin 1s linear infinite', width: 11, height: 11 }} viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25"/>
                        <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Signing in
                    </span>
                  : 'Sign In'
                }
              </button>
            </div>
          </form>

          {/* OR */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '12px 0' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' }} />
            <span style={{ fontSize: '9px', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.22)', fontFamily: MONO, textTransform: 'uppercase' }}>or</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' }} />
          </div>

          <GoogleSignInButton text="Sign in with Google" action="login" />

          <p style={{ margin: '12px 0 0', textAlign: 'center', fontSize: '10px', color: 'rgba(255,255,255,0.3)', fontFamily: MONO }}>
            No account?{' '}
            <Link to="/register"
              style={{ color: '#c04800', fontWeight: 700, textDecoration: 'none', letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '10px' }}
              onMouseEnter={e => e.target.style.color = '#e05810'}
              onMouseLeave={e => e.target.style.color = '#c04800'}>
              Create One
            </Link>
          </p>
        </div>

        <p style={{ marginTop: '14px', fontSize: '9px', color: 'rgba(255,255,255,0.18)', fontFamily: MONO }}>
          Read our{' '}
          <Link to="/privacy" style={{ color: 'rgba(255,255,255,0.32)', textDecoration: 'underline', textUnderlineOffset: '2px' }}
            onMouseEnter={e => e.target.style.color = 'rgba(255,255,255,0.55)'}
            onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.32)'}>
            Privacy Policy
          </Link>
        </p>
      </div>

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
