import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { login, clearError, selectAuth } from '../features/authSlice';
import EsoLogo from '../components/EsoLogo';
import GoogleSignInButton from '../components/GoogleSignInButton';
import IntrovertsBg from '../components/IntrovertsBg';
import { usePageTitle } from '../hooks/usePageTitle';

/* ─── shared input style ─────────────────────────────────────────────────── */
const INPUT =
  'flex-1 min-w-0 px-3 py-2 rounded-md text-[0.78rem] tracking-wide font-mono ' +
  'bg-[#0d0d14] border border-white/10 text-white/85 placeholder-white/20 ' +
  'focus:outline-none focus:border-white/35 focus:bg-[#111119] transition-all';

const LABEL =
  'w-24 shrink-0 text-[0.62rem] tracking-[0.14em] uppercase font-semibold text-white/50';

function Login() {
  usePageTitle('Sign In');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector(selectAuth);
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [oauthError, setOauthError] = useState('');
  const [touched, setTouched] = useState({});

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
    if (!touched[name]) setTouched(p => ({ ...p, [name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ username: true, password: true });
    if (!formData.username || !formData.password) return;
    try {
      await dispatch(login(formData)).unwrap();
      navigate('/home', { replace: true });
    } catch {}
  };

  const isFormValid = formData.username.trim() && formData.password;

  const userOk  = formData.username.trim().length >= 1;
  const passOk  = formData.password.length >= 1;

  const EyeOff = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );
  const EyeOn = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden font-mono">
      <div className="absolute inset-0 z-0"><IntrovertsBg /></div>
      <div className="absolute inset-0 z-10 bg-black/50" />

      <div className="relative z-20 w-full max-w-sm px-5 py-10 mx-auto">

        {/* ── Header ── */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4 opacity-90 hover:opacity-100 transition-opacity">
            <EsoLogo className="h-11 w-auto mx-auto" />
          </Link>
          <h1 className="text-lg font-light tracking-[0.3em] uppercase text-white mb-1">
            Sign In
          </h1>
          <p className="text-[0.62rem] tracking-[0.22em] uppercase text-white/35">
            Continue your journey
          </p>
        </div>

        {/* ── Card ── */}
        <div
          className="rounded-2xl p-6"
          style={{
            background: 'rgba(16, 14, 22, 0.82)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.09)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)',
          }}
        >
          <form onSubmit={handleSubmit} className="space-y-3">

            {/* Username */}
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <label htmlFor="login-username" className={LABEL}>Username</label>
                <input
                  id="login-username" name="username" type="text"
                  autoComplete="username" required
                  value={formData.username} onChange={handleChange}
                  className={INPUT}
                  placeholder="enter username"
                  disabled={loading}
                />
              </div>
              {touched.username && !userOk && (
                <ProgressHint progress={0} hint="Required" color="#f87171" indent={96} />
              )}
            </div>

            {/* Password */}
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <label htmlFor="login-password" className={LABEL}>Password</label>
                <div className="flex-1 relative">
                  <input
                    id="login-password" name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password" required
                    value={formData.password} onChange={handleChange}
                    className={`${INPUT} flex-1 w-full pr-9`}
                    placeholder="enter password"
                    disabled={loading}
                  />
                  <button type="button" onClick={() => setShowPassword(p => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors"
                    aria-label={showPassword ? 'Hide' : 'Show'}>
                    {showPassword ? <EyeOff /> : <EyeOn />}
                  </button>
                </div>
              </div>
              {touched.password && !passOk && (
                <ProgressHint progress={0} hint="Required" color="#f87171" indent={96} />
              )}
            </div>

            {/* Server errors */}
            {(oauthError || error) && (
              <div className="px-3 py-2 rounded-lg bg-red-500/8 border border-red-500/20">
                <p className="text-[0.65rem] text-red-400 tracking-wide">
                  {oauthError || 'Invalid username or password'}
                </p>
              </div>
            )}

            {/* Forgot */}
            <div className="text-right pt-0.5">
              <Link to="/forgot-password"
                className="text-[0.62rem] text-white/35 hover:text-white/70 transition-colors tracking-wide">
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit" disabled={loading}
              className="w-full py-2.5 rounded-lg text-[0.72rem] tracking-[0.18em] uppercase font-semibold transition-all duration-200 mt-1"
              style={{
                background: isFormValid && !loading ? '#ffffff' : 'rgba(255,255,255,0.07)',
                color: isFormValid && !loading ? '#0a0a0e' : 'rgba(255,255,255,0.3)',
                border: isFormValid && !loading ? 'none' : '1px solid rgba(255,255,255,0.08)',
                boxShadow: isFormValid && !loading ? '0 4px 20px rgba(255,255,255,0.15)' : 'none',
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
          </form>

          {/* Divider */}
          <Divider />

          {/* Google */}
          <GoogleSignInButton text="Sign in with Google" action="login" />

          {/* Footer link */}
          <div className="mt-4 pt-4 border-t border-white/[0.06] text-center">
            <p className="text-[0.62rem] text-white/35 tracking-wide">
              No account?{' '}
              <Link to="/register"
                className="text-white/65 hover:text-white transition-colors uppercase tracking-wider font-semibold">
                Create one
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center pt-5">
          <p className="text-[0.6rem] text-white/25">
            Read our{' '}
            <Link to="/privacy" className="underline underline-offset-2 hover:text-white/55 transition-colors">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Shared sub-components ──────────────────────────────────────────────── */

function ProgressHint({ progress, hint, color, indent = 0 }) {
  return (
    <div className="flex items-center gap-2" style={{ paddingLeft: indent + 12 }}>
      <div className="flex-1 h-[2px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
        <div className="h-full rounded-full transition-all duration-300"
          style={{ width: `${progress}%`, background: color }} />
      </div>
      {hint && (
        <span className="text-[0.56rem] whitespace-nowrap font-mono" style={{ color }}>{hint}</span>
      )}
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
      <span className="text-[0.58rem] tracking-widest uppercase text-white/25">or</span>
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
    </div>
  );
}

export default Login;
