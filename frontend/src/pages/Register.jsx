import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, selectAuth } from '../features/authSlice';
import IntrovertsBg from '../components/IntrovertsBg';
import EsoLogo from '../components/EsoLogo';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { usePageTitle } from '../hooks/usePageTitle';

/* pw helpers */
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
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pw)) return 'Add symbol';
  return null;
}
const SCORE_CLR = ['#ef4444','#ef4444','#f97316','#eab308','#22c55e','#22c55e'];

/* icons */
function IconUser()  { return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }
function IconMail()  { return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>; }
function IconLock()  { return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>; }
function IconEyeOff(){ return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>; }
function IconEye()   { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>; }

/* shared */
const MONO  = "'Courier New', Courier, monospace";
const LABEL = { width: '64px', flexShrink: 0, fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', fontFamily: MONO };
const IBOX  = { display: 'flex', alignItems: 'center', gap: '6px', flex: 1, background: '#0a0a0a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '2px', padding: '6px 8px', minWidth: 0 };
const IEL   = { flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'rgba(255,255,255,0.5)', fontSize: '11px', fontFamily: MONO, minWidth: 0 };
const ICON  = { color: 'rgba(255,255,255,0.28)', flexShrink: 0, display: 'flex' };

function Bar({ show, pct, hint, color }) {
  if (!show) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingLeft: '74px', marginTop: '3px' }}>
      <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)', borderRadius: '99px', overflow: 'hidden' }}>
        <div style={{ width: `${Math.max(pct, hint ? 5 : 0)}%`, height: '100%', background: color, transition: 'width 0.2s' }} />
      </div>
      {hint && <span style={{ fontSize: '9px', color, fontFamily: MONO, whiteSpace: 'nowrap' }}>{hint}</span>}
    </div>
  );
}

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

  const score     = pwScore(form.password);
  const uOk       = form.username.trim().length >= 3;
  const eOk       = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const pOk       = score === 5;
  const cOk       = form.confirm === form.password && form.confirm.length > 0;
  const isValid   = uOk && eOk && pOk && cOk;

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

  /* success */
  if (showSuccess && user) {
    return (
      <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', inset: 0 }}><IntrovertsBg /></div>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.75)' }} />
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '36px 28px', background: '#080808', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '3px', maxWidth: '280px', width: '100%' }}>
          <div style={{ width: 40, height: 40, margin: '0 auto 12px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(220,80,8,0.3)', background: 'rgba(220,80,8,0.06)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(220,80,8,0.9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2 style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: 300, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)', fontFamily: 'Georgia, serif' }}>Account Created</h2>
          <p style={{ margin: '0 0 16px', fontSize: '10px', color: 'rgba(255,255,255,0.3)', fontFamily: MONO }}>Welcome, {user.username}</p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '9px', color: 'rgba(255,255,255,0.22)', fontFamily: MONO, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'rgba(220,80,8,0.8)', animation: 'pulse 1.4s ease-in-out infinite' }} />
            Redirecting
          </div>
        </div>
        <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>
      </div>
    );
  }

  const selSt = { background: '#0a0a0a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '2px', color: 'rgba(255,255,255,0.45)', fontSize: '10px', fontFamily: MONO, padding: '6px 4px', outline: 'none', cursor: 'pointer', appearance: 'none', WebkitAppearance: 'none' };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}><IntrovertsBg /></div>
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'rgba(0,0,0,0.75)' }} />

      <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', padding: '28px 16px' }}>

        {/* Logo */}
        <Link to="/" style={{ marginBottom: '10px', opacity: 0.7 }}>
          <EsoLogo className="h-6 w-auto" />
        </Link>

        {/* Title */}
        <h1 style={{ margin: '0 0 4px', fontSize: '17px', fontWeight: 300, letterSpacing: '0.4em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.82)', fontFamily: 'Georgia, serif' }}>
          Register
        </h1>
        <p style={{ margin: '0 0 14px', fontSize: '9px', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)', fontFamily: MONO }}>
          Begin Your Journey
        </p>

        {/* Card */}
        <div style={{ width: '100%', maxWidth: '340px', background: '#080808', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '3px', padding: '16px 18px 14px' }}>

          {error && (
            <div style={{ marginBottom: '8px', padding: '5px 8px', background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.18)', borderRadius: '2px' }}>
              <p style={{ margin: 0, fontSize: '10px', color: '#f87171', fontFamily: MONO }}>{error.message || 'Registration failed'}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* username */}
            <div style={{ marginBottom: '7px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={LABEL}>Username</span>
                <div style={IBOX}>
                  <span style={ICON}><IconUser /></span>
                  <input name="username" type="text" required maxLength={30}
                    value={form.username} onChange={onChange}
                    placeholder="choose a username" disabled={loading} style={IEL} />
                </div>
              </div>
              <Bar show={touched.username} pct={Math.min(100,(form.username.trim().length/3)*100)} hint={touched.username && !uOk ? 'Min 3 chars' : null} color={uOk ? '#22c55e' : '#ef4444'} />
            </div>

            {/* email */}
            <div style={{ marginBottom: '7px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={LABEL}>Email</span>
                <div style={IBOX}>
                  <span style={ICON}><IconMail /></span>
                  <input name="email" type="email" required autoComplete="email"
                    value={form.email} onChange={onChange}
                    placeholder="your@email.com" disabled={loading} style={IEL} />
                </div>
              </div>
              <Bar show={touched.email && form.email.length > 0} pct={eOk ? 100 : 40} hint={touched.email && form.email.length > 0 && !eOk ? 'Invalid email' : null} color={eOk ? '#22c55e' : '#ef4444'} />
            </div>

            {/* password */}
            <div style={{ marginBottom: '7px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={LABEL}>Password</span>
                <div style={IBOX}>
                  <span style={ICON}><IconLock /></span>
                  <input name="password" type={showPass ? 'text' : 'password'} required
                    value={form.password} onChange={onChange}
                    placeholder="secure password" disabled={loading} style={IEL} />
                  <button type="button" onClick={() => setShowPass(p => !p)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'rgba(255,255,255,0.28)', flexShrink: 0, display: 'flex' }}
                    aria-label={showPass ? 'Hide' : 'Show'}>
                    {showPass ? <IconEyeOff /> : <IconEye />}
                  </button>
                </div>
              </div>
              <Bar show={touched.password && form.password.length > 0} pct={(score/5)*100} hint={touched.password && form.password.length > 0 ? pwHint(form.password) : null} color={SCORE_CLR[score]} />
            </div>

            {/* confirm */}
            <div style={{ marginBottom: '7px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={LABEL}>Confirm</span>
                <div style={IBOX}>
                  <span style={ICON}><IconLock /></span>
                  <input name="confirm" type={showPass ? 'text' : 'password'} required
                    value={form.confirm} onChange={onChange}
                    placeholder="re-enter password" disabled={loading} style={IEL} />
                </div>
              </div>
              <Bar show={touched.confirm && form.confirm.length > 0} pct={cOk ? 100 : Math.min(85, form.password.length ? (form.confirm.length/form.password.length)*100 : 0)} hint={touched.confirm && form.confirm.length > 0 && !cOk ? "Doesn't match" : null} color={cOk ? '#22c55e' : '#ef4444'} />
            </div>

            {/* age + gender */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span style={{ ...LABEL, width: 'auto' }}>Age</span>
              <select name="age" value={form.age} onChange={onChange} disabled={loading} style={{ ...selSt, width: '72px' }}>
                <option value="">—</option>
                <option value="18-24">18–24</option>
                <option value="25-34">25–34</option>
                <option value="35-44">35–44</option>
                <option value="45+">45+</option>
              </select>
              <span style={{ ...LABEL, width: 'auto' }}>Gender</span>
              <select name="gender" value={form.gender} onChange={onChange} disabled={loading} style={{ ...selSt, flex: 1 }}>
                <option value="">—</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* submit — compact centered button */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button type="submit" disabled={loading}
                style={{
                  padding: '5px 24px',
                  background: isValid && !loading ? 'rgba(170,60,8,0.18)' : 'transparent',
                  border: `1px solid ${isValid && !loading ? '#b84000' : 'rgba(255,255,255,0.09)'}`,
                  borderRadius: '2px',
                  color: isValid && !loading ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.2)',
                  fontSize: '10px', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase',
                  fontFamily: MONO, cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'background 0.15s, border-color 0.15s',
                }}
                onMouseEnter={e => { if (isValid && !loading) e.currentTarget.style.background = 'rgba(170,60,8,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = isValid && !loading ? 'rgba(170,60,8,0.18)' : 'transparent'; }}
              >
                {loading
                  ? <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg style={{ animation: 'spin 1s linear infinite', width: 11, height: 11 }} viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25"/>
                        <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Creating
                    </span>
                  : 'Create Account'
                }
              </button>
            </div>
          </form>

          {/* OR */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '11px 0' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' }} />
            <span style={{ fontSize: '9px', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.22)', fontFamily: MONO, textTransform: 'uppercase' }}>or</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' }} />
          </div>

          <GoogleSignInButton text="Sign up with Google" action="register" />

          <p style={{ margin: '11px 0 0', textAlign: 'center', fontSize: '10px', color: 'rgba(255,255,255,0.3)', fontFamily: MONO }}>
            Have an account?{' '}
            <Link to="/login"
              style={{ color: '#c04800', fontWeight: 700, textDecoration: 'none', letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '10px' }}
              onMouseEnter={e => e.target.style.color = '#e05810'}
              onMouseLeave={e => e.target.style.color = '#c04800'}>
              Sign In
            </Link>
          </p>
        </div>

        <p style={{ marginTop: '12px', fontSize: '9px', color: 'rgba(255,255,255,0.18)', fontFamily: MONO }}>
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
