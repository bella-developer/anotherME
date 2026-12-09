import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { login, clearError, selectAuth } from '../features/authSlice';
import EsoLogo from '../components/EsoLogo';
import GoogleSignInButton from '../components/GoogleSignInButton';
import IntrovertsBg from '../components/IntrovertsBg';
import { usePageTitle } from '../hooks/usePageTitle';

/* ─── icons ──────────────────────────────────────────────────────────────── */
function UserIcon() {
  return (
    <svg className="w-3.5 h-3.5 text-white/30 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg className="w-3.5 h-3.5 text-white/30 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  );
}
function EyeOff() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );
}
function EyeOn() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

/* ─── shared input row ───────────────────────────────────────────────────── */
function InputRow({ label, icon, children }) {
  return (
    <div className="flex items-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
      <span
        className="shrink-0 text-[0.6rem] tracking-[0.14em] uppercase font-bold font-mono"
        style={{ color: 'rgba(255,255,255,0.7)', width: '90px', paddingLeft: '14px', paddingRight: '10px' }}
      >
        {label}
      </span>
      <div className="flex items-center flex-1 gap-2 py-2 pr-3">
        {icon}
        {children}
      </div>
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
      <span className="text-[0.58rem] tracking-widest uppercase font-mono" style={{ color: 'rgba(255,255,255,0.22)' }}>or</span>
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
    </div>
  );
}

/* ─── star ornament ──────────────────────────────────────────────────────── */
function StarOrnament() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ display: 'inline-block' }}>
      <path d="M9 0 L10.2 7.8 L18 9 L10.2 10.2 L9 18 L7.8 10.2 L0 9 L7.8 7.8 Z"
        fill="#f97316" />
    </svg>
  );
}

/* ─── component ──────────────────────────────────────────────────────────── */
function Login() {
  usePageTitle('Sign In');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector(selectAuth);
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [oauthError, setOauthError] = useState('');

  useEffect(() => {
    const e = searchParams.get('error');
    if (e) { setOauthError(decodeURIComponent(e)); setTimeout(() => setOauthError(''), 10000); }
  }, [searchParams]);

  useEffect(() => {
    if (isAuthenticated) navigate('/home', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => () => dispatch(clearError()), [dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(p => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.password) return;
    try {
      await dispatch(login(formData)).unwrap();
      navigate('/home', { replace: true });
    } catch {}
  };

  const isFormValid = formData.username.trim() && formData.password;

  const inputStyle = {
    flex: 1,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: 'rgba(255,255,255,0.75)',
    fontSize: '0.72rem',
    fontFamily: 'ui-monospace, monospace',
    letterSpacing: '0.04em',
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden font-mono">
      <div className="absolute inset-0 z-0"><IntrovertsBg /></div>
      <div className="absolute inset-0 z-10" style={{ background: 'rgba(0,0,0,0.52)' }} />

      <div className="relative z-20 flex flex-col items-center w-full px-5"
        style={{ maxWidth: '420px', margin: '0 auto' }}>

        {/* Logo */}
        <Link to="/" className="mb-5 opacity-90 hover:opacity-100 transition-opacity">
          <EsoLogo className="h-9 w-auto" />
        </Link>

        {/* Title */}
        <h1
          className="text-center uppercase font-light mb-1"
          style={{ fontSize: '1.5rem', letterSpacing: '0.3em', color: '#ffffff' }}
        >
          Sign In
        </h1>

        {/* Star + line ornament */}
        <div className="flex items-center gap-0 mb-2" style={{ width: '160px' }}>
          <div className="flex-1 h-px" style={{ background: 'rgba(255,160,60,0.4)' }} />
          <div className="px-2"><StarOrnament /></div>
          <div className="flex-1 h-px" style={{ background: 'rgba(255,160,60,0.4)' }} />
        </div>

        {/* Subtitle */}
        <p className="mb-6 text-center uppercase tracking-[0.2em] text-[0.6rem]"
          style={{ color: 'rgba(255,255,255,0.4)' }}>
          Continue Your Journey
        </p>

        {/* Card */}
        <div className="w-full" style={{
          border: '1px solid rgba(255,255,255,0.13)',
          borderRadius: '4px',
          background: 'rgba(10,8,16,0.72)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          overflow: 'hidden',
        }}>

          {/* Error banner */}
          {(oauthError || error) && (
            <div className="px-4 py-2.5" style={{ background: 'rgba(239,68,68,0.08)', borderBottom: '1px solid rgba(239,68,68,0.18)' }}>
              <p className="text-[0.65rem] font-mono" style={{ color: '#f87171' }}>
                {oauthError || 'Invalid username or password'}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Username row */}
            <InputRow label="USERNAME" icon={<UserIcon />}>
              <input
                name="username" type="text"
                autoComplete="username" required
                value={formData.username} onChange={handleChange}
                placeholder="enter username"
                disabled={loading}
                style={{
                  ...inputStyle,
                  '::placeholder': { color: 'rgba(255,255,255,0.28)' },
                }}
                className="placeholder-white/30 bg-transparent outline-none border-none w-full text-[0.72rem] tracking-wide font-mono text-white/75"
              />
            </InputRow>

            {/* Password row */}
            <InputRow label="PASSWORD" icon={<LockIcon />}>
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password" required
                value={formData.password} onChange={handleChange}
                placeholder="enter password"
                disabled={loading}
                className="placeholder-white/30 bg-transparent outline-none border-none flex-1 text-[0.72rem] tracking-wide font-mono text-white/75 min-w-0"
              />
              <button type="button" onClick={() => setShowPassword(p => !p)}
                className="shrink-0 transition-colors hover:text-white/70"
                style={{ color: 'rgba(255,255,255,0.3)' }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff /> : <EyeOn />}
              </button>
            </InputRow>

            {/* Forgot password */}
            <div className="text-right px-4 pt-2.5 pb-1">
              <Link to="/forgot-password"
                className="text-[0.6rem] font-mono tracking-wide transition-colors hover:text-white/60"
                style={{ color: 'rgba(255,255,255,0.3)', fontStyle: 'italic' }}>
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <div className="px-4 pb-4 pt-1">
              <button
                type="submit" disabled={loading}
                className="w-full py-2.5 uppercase tracking-[0.18em] text-[0.68rem] font-bold font-mono transition-all duration-200"
                style={{
                  background: isFormValid && !loading
                    ? 'rgba(185,70,10,0.18)'
                    : 'rgba(255,255,255,0.03)',
                  color: isFormValid && !loading ? '#ffffff' : 'rgba(255,255,255,0.22)',
                  border: `1px solid ${isFormValid && !loading ? '#f97316' : 'rgba(255,255,255,0.08)'}`,
                  borderRadius: '3px',
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in
                  </span>
                ) : 'Sign In'}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="px-4">
            <Divider />
          </div>

          {/* Google */}
          <div className="px-4 pb-4">
            <GoogleSignInButton text="Sign in with Google" action="login" />
          </div>

          {/* Footer */}
          <div className="px-4 pb-4 text-center" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-[0.62rem] font-mono pt-3" style={{ color: 'rgba(255,255,255,0.3)' }}>
              No account?{' '}
              <Link to="/register"
                className="uppercase tracking-wider font-bold transition-colors hover:text-white/80"
                style={{ color: '#f97316' }}>
                Create One
              </Link>
            </p>
          </div>
        </div>

        {/* Privacy */}
        <div className="mt-6 text-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex-1 h-px" style={{ background: 'rgba(249,115,22,0.2)' }} />
            <p className="text-[0.6rem] font-mono" style={{ color: 'rgba(255,255,255,0.22)' }}>
              Read our{' '}
              <Link to="/privacy"
                className="underline underline-offset-2 transition-colors hover:text-white/55"
                style={{ color: '#f97316' }}>
                Privacy Policy
              </Link>
            </p>
            <div className="flex-1 h-px" style={{ background: 'rgba(249,115,22,0.2)' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
