import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, selectAuth } from '../features/authSlice';
import IntrovertsBg from '../components/IntrovertsBg';
import EsoLogo from '../components/EsoLogo';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { usePageTitle } from '../hooks/usePageTitle';

/* ── Password helpers ────────────────────────────────────────────────────── */
function pwScore(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw)) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pw)) s++;
  return s;
}
function pwHint(pw) {
  if (!pw) return null;
  if (pw.length < 8) return 'Min 8 chars';
  if (!/[a-z]/.test(pw)) return 'Add lowercase';
  if (!/[A-Z]/.test(pw)) return 'Add uppercase';
  if (!/[0-9]/.test(pw)) return 'Add a number';
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pw)) return 'Add special char';
  return null;
}
const SCORE_CLR = ['#ef4444','#ef4444','#f97316','#eab308','#22c55e','#22c55e'];

/* ── Icons ───────────────────────────────────────────────────────────────── */
function IconUser() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
}
function IconMail() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>;
}
function IconLock() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}
function IconEyeOff() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;
}
function IconEye() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
}

/* ── Star ornament ───────────────────────────────────────────────────────── */
function StarDivider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, margin: '6px auto 10px', width: '220px' }}>
      <div style={{ flex: 1, height: '1px', background: 'rgba(200,100,20,0.55)' }} />
      <svg width="20" height="20" viewBox="0 0 20 20" style={{ margin: '0 6px', flexShrink: 0 }}>
        <path d="M10 1 L11.5 8.5 L19 10 L11.5 11.5 L10 19 L8.5 11.5 L1 10 L8.5 8.5 Z" fill="#e8600a"/>
      </svg>
      <div style={{ flex: 1, height: '1px', background: 'rgba(200,100,20,0.55)' }} />
    </div>
  );
}

/* ── Shared style objects ────────────────────────────────────────────────── */
const LABEL_STYLE = {
  width: '78px', flexShrink: 0,
  fontSize: '11px', fontWeight: 700,
  letterSpacing: '0.1em', textTransform: 'uppercase',
  color: 'rgba(255,255,255,0.88)',
  fontFamily: "'Courier New', Courier, monospace",
};
const INPUT_BOX = {
  display: 'flex', alignItems: 'center', gap: '8px',
  flex: 1,
  background: '#1a1208',
  border: '1px solid rgba(255,255,255,0.13)',
  borderRadius: '2px',
  padding: '9px 10px',
  minWidth: 0,
};
const INPUT_EL = {
  flex: 1,
  background: 'transparent', border: 'none', outline: 'none',
  color: 'rgba(255,255,255,0.55)',
  fontSize: '12px',
  fontFamily: "'Courier New', Courier, monospace",
  letterSpacing: '0.03em',
  minWidth: 0,
};

/* ── StrengthBar ─────────────────────────────────────────────────────────── */
function StrengthBar({ pct, hint, color, show }) {
  if (!show) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '92px', marginTop: '4px' }}>
      <div style={{ flex: 1, height: '2px', borderRadius: '99px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
        <div style={{ width: `${Math.max(pct, hint ? 6 : 0)}%`, height: '100%', background: color, borderRadius: '99px', transition: 'width 0.25s' }} />
      </div>
      {hint && <span style={{ fontSize: '10px', color, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{hint}</span>}
    </div>
  );
}

/* ── Component ───────────────────────────────────────────────────────────── */
export default function Register() {
  usePageTitle('Register');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading, error } = useSelector(selectAuth);

  const [showSuccess, setShowSuccess] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '', age: '', gender: '' });
  const [showPass, setShowPass] = useState(false);
  const [touched, setTouched] = useState({});

  useEffect(() => { if (isAuthenticated && !showSuccess) navigate('/home'); }, [isAuthenticated, navigate, showSuccess]);

  const onChange = e => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (!touched[name]) setTouched(p => ({ ...p, [name]: true }));
  };

  const score      = pwScore(form.password);
  const usernameOk = form.username.trim().length >= 3;
  const emailOk    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const pwOk       = score === 5;
  const confirmOk  = form.confirm === form.password && form.confirm.length > 0;
  const isValid    = usernameOk && emailOk && pwOk && confirmOk;

  const handleSubmit = async e => {
    e.preventDefault();
    setTouched({ username: true, email: true, password: true, confirm: true });
    if (!isValid) return;
    const data = { username: form.username.trim(), email: form.email.trim(), password: form.password };
    if (form.age)    data.age    = { '18-24': 21, '25-34': 29, '35-44': 39, '45+': 50 }[form.age];
    if (form.gender) data.gender = form.gender;
    const result = await dispatch(register(data));
    if (register.fulfilled.match(result)) { setShowSuccess(true); setTimeout(() => navigate('/home'), 1500); }
  };

  /* ── Success screen ── */
  if (showSuccess && user) {
    return (
      <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', inset: 0 }}><IntrovertsBg /></div>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)' }} />
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '48px 32px', background: '#0f0b06', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '2px', maxWidth: '340px', width: '100%' }}>
          <div style={{ width: 52, height: 52, margin: '0 auto 16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(232,96,10,0.4)', background: 'rgba(232,96,10,0.07)' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#e8600a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2 style={{ margin: '0 0 6px', fontSize: '14px', fontWeight: 300, letterSpacing: '0.25em', textTransform: 'uppercase', color: '#fff', fontFamily: 'Georgia, serif' }}>Account Created</h2>
          <p style={{ margin: '0 0 20px', fontSize: '11px', color: 'rgba(255,255,255,0.35)', fontFamily: 'monospace' }}>Welcome, {user.username}</p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '10px', color: 'rgba(255,255,255,0.25)', fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.15em' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#e8600a', animation: 'pulse 1.4s ease-in-out infinite' }} />
            Redirecting
          </div>
        </div>
        <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }`}</style>
      </div>
    );
  }

  /* ── Form ── */
  const selectStyle = {
    background: '#1a1208', border: '1px solid rgba(255,255,255,0.13)', borderRadius: '2px',
    color: 'rgba(255,255,255,0.55)', fontSize: '11px',
    fontFamily: "'Courier New', monospace",
    padding: '8px 6px', outline: 'none', cursor: 'pointer',
    appearance: 'none', WebkitAppearance: 'none',
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}><IntrovertsBg /></div>
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'rgba(0,0,0,0.55)' }} />

      <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', padding: '40px 16px' }}>

        {/* Logo */}
        <Link to="/" style={{ marginBottom: '20px', opacity: 0.95 }}>
          <EsoLogo className="h-8 w-auto" />
        </Link>

        {/* Title */}
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 300, letterSpacing: '0.35em', textTransform: 'uppercase', color: '#ffffff', fontFamily: 'Georgia, serif' }}>
          Register
        </h1>

        <StarDivider />

        <p style={{ margin: '0 0 28px', fontSize: '10px', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.42)', fontFamily: "'Courier New', Courier, monospace" }}>
          Begin Your Journey
        </p>

        {/* ── Card ── */}
        <div style={{ width: '100%', maxWidth: '420px', background: '#0f0b06', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '2px', padding: '28px 28px 22px' }}>

          {error && (
            <div style={{ marginBottom: '16px', padding: '8px 12px', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.25)', borderRadius: '2px' }}>
              <p style={{ margin: 0, fontSize: '11px', color: '#f87171', fontFamily: 'monospace' }}>
                {error.message || 'Registration failed'}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* USERNAME */}
            <div style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={LABEL_STYLE}>Username</span>
                <div style={INPUT_BOX}>
                  <span style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}><IconUser /></span>
                  <input name="username" type="text" required maxLength={30}
                    value={form.username} onChange={onChange}
                    placeholder="choose a username" disabled={loading} style={INPUT_EL} />
                </div>
              </div>
              <StrengthBar
                show={touched.username}
                pct={Math.min(100, (form.username.trim().length / 3) * 100)}
                hint={touched.username && !usernameOk ? 'Min 3 chars' : null}
                color={usernameOk ? '#22c55e' : '#ef4444'}
              />
            </div>

            {/* EMAIL */}
            <div style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={LABEL_STYLE}>Email</span>
                <div style={INPUT_BOX}>
                  <span style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}><IconMail /></span>
                  <input name="email" type="email" required autoComplete="email"
                    value={form.email} onChange={onChange}
                    placeholder="your@email.com" disabled={loading} style={INPUT_EL} />
                </div>
              </div>
              <StrengthBar
                show={touched.email && form.email.length > 0}
                pct={emailOk ? 100 : 40}
                hint={touched.email && form.email.length > 0 && !emailOk ? 'Invalid email' : null}
                color={emailOk ? '#22c55e' : '#ef4444'}
              />
            </div>

            {/* PASSWORD */}
            <div style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={LABEL_STYLE}>Password</span>
                <div style={INPUT_BOX}>
                  <span style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}><IconLock /></span>
                  <input name="password" type={showPass ? 'text' : 'password'} required
                    value={form.password} onChange={onChange}
                    placeholder="secure password" disabled={loading} style={INPUT_EL} />
                  <button type="button" onClick={() => setShowPass(p => !p)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'rgba(255,255,255,0.35)', flexShrink: 0, display: 'flex', alignItems: 'center' }}
                    aria-label={showPass ? 'Hide' : 'Show'}>
                    {showPass ? <IconEyeOff /> : <IconEye />}
                  </button>
                </div>
              </div>
              <StrengthBar
                show={touched.password && form.password.length > 0}
                pct={(score / 5) * 100}
                hint={touched.password && form.password.length > 0 ? pwHint(form.password) : null}
                color={SCORE_CLR[score]}
              />
            </div>

            {/* CONFIRM */}
            <div style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={LABEL_STYLE}>Confirm</span>
                <div style={INPUT_BOX}>
                  <span style={{ color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}><IconLock /></span>
                  <input name="confirm" type={showPass ? 'text' : 'password'} required
                    value={form.confirm} onChange={onChange}
                    placeholder="re-enter password" disabled={loading} style={INPUT_EL} />
                </div>
              </div>
              <StrengthBar
                show={touched.confirm && form.confirm.length > 0}
                pct={confirmOk ? 100 : Math.min(85, form.password.length ? (form.confirm.length / form.password.length) * 100 : 0)}
                hint={touched.confirm && form.confirm.length > 0 && !confirmOk ? "Doesn't match" : null}
                color={confirmOk ? '#22c55e' : '#ef4444'}
              />
            </div>

            {/* AGE + GENDER */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
              <span style={LABEL_STYLE}>Age</span>
              <select name="age" value={form.age} onChange={onChange} disabled={loading}
                style={{ ...selectStyle, width: '80px' }}>
                <option value="" className="bg-neutral-900">—</option>
                <option value="18-24" className="bg-neutral-900">18–24</option>
                <option value="25-34" className="bg-neutral-900">25–34</option>
                <option value="35-44" className="bg-neutral-900">35–44</option>
                <option value="45+" className="bg-neutral-900">45+</option>
              </select>
              <span style={{ ...LABEL_STYLE, width: 'auto' }}>Gender</span>
              <select name="gender" value={form.gender} onChange={onChange} disabled={loading}
                style={{ ...selectStyle, flex: 1 }}>
                <option value="" className="bg-neutral-900">—</option>
                <option value="male" className="bg-neutral-900">Male</option>
                <option value="female" className="bg-neutral-900">Female</option>
                <option value="other" className="bg-neutral-900">Other</option>
              </select>
            </div>

            {/* CREATE ACCOUNT button */}
            <button
              type="submit" disabled={loading}
              style={{
                width: '100%', padding: '11px',
                background: '#1c1008',
                border: `1px solid ${isValid && !loading ? '#d4580a' : 'rgba(200,100,20,0.3)'}`,
                borderRadius: '2px',
                color: isValid && !loading ? '#ffffff' : 'rgba(255,255,255,0.3)',
                fontSize: '12px', fontWeight: 700,
                letterSpacing: '0.22em', textTransform: 'uppercase',
                fontFamily: "'Courier New', Courier, monospace",
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'border-color 0.2s, background 0.2s',
              }}
              onMouseEnter={e => { if (isValid && !loading) e.currentTarget.style.background = '#261508'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#1c1008'; }}
            >
              {loading
                ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <svg style={{ animation: 'spin 1s linear infinite', width: 14, height: 14 }} viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25"/>
                      <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Creating
                  </span>
                : 'Create Account'
              }
            </button>
          </form>

          {/* OR divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '18px 0' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
            <span style={{ fontSize: '10px', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace', textTransform: 'uppercase' }}>or</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
          </div>

          {/* Google */}
          <GoogleSignInButton text="Sign up with Google" action="register" />

          {/* Footer */}
          <p style={{ margin: '18px 0 0', textAlign: 'center', fontSize: '11px', color: 'rgba(255,255,255,0.38)', fontFamily: "'Courier New', Courier, monospace" }}>
            Have an account?{' '}
            <Link to="/login"
              style={{ color: '#d4580a', fontWeight: 700, textDecoration: 'none', letterSpacing: '0.08em', textTransform: 'uppercase' }}
              onMouseEnter={e => e.target.style.color = '#f06520'}
              onMouseLeave={e => e.target.style.color = '#d4580a'}>
              Sign In
            </Link>
          </p>
        </div>

        {/* Privacy Policy */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '32px', width: '100%', maxWidth: '420px' }}>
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
