import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { login, clearError, selectAuth } from '../features/authSlice';
import EsoLogo from '../components/EsoLogo';
import GoogleSignInButton from '../components/GoogleSignInButton';
import IntrovertsBg from '../components/IntrovertsBg';
import { usePageTitle } from '../hooks/usePageTitle';

function Login() {
  usePageTitle('Sign In');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector(selectAuth);
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [oauthError, setOauthError] = useState('');
  // track which fields have been touched to show inline hints
  const [touched, setTouched] = useState({ username: false, password: false });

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
    if (!formData.username || !formData.password) return;
    try {
      await dispatch(login(formData)).unwrap();
      navigate('/home', { replace: true });
    } catch {}
  };

  const isFormValid = formData.username.trim() && formData.password;

  // per-field progress (0–100) and hint text — only shown after first touch
  const userProgress = Math.min(100, (formData.username.trim().length / 3) * 100);
  const passProgress = formData.password.length > 0 ? 100 : 0;
  const userOk = formData.username.trim().length >= 1;
  const passOk = formData.password.length >= 1;

  const EyeIcon = () => showPassword ? (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  ) : (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0"><IntrovertsBg /></div>
      <div className="absolute inset-0 z-10 bg-black/35 backdrop-blur-sm" />

      <div className="relative z-20 w-full max-w-xs px-4 py-8 mx-auto">
        {/* Header */}
        <div className="text-center mb-5">
          <Link to="/" className="inline-block mb-1 hover:opacity-80 transition-opacity">
            <EsoLogo className="h-10 w-auto mx-auto" />
          </Link>
          <h1 className="text-base font-light tracking-[0.25em] uppercase text-white mt-2">Sign In</h1>
          <p className="text-[0.6rem] tracking-[0.18em] uppercase text-white/35 mt-0.5">Continue your journey</p>
        </div>

        <div className="border border-white/10 rounded-xl p-4" style={{ background: 'rgba(10,10,14,0.65)', backdropFilter: 'blur(16px)' }}>
          <form onSubmit={handleSubmit} className="space-y-2.5">

            {/* Username row */}
            <div>
              <div className="flex items-center gap-2">
                <label htmlFor="username" className="w-20 shrink-0 text-[0.6rem] tracking-[0.12em] uppercase text-white/45 font-medium">
                  Username
                </label>
                <input
                  id="username" name="username" type="text" autoComplete="username" required
                  value={formData.username} onChange={handleChange}
                  className="flex-1 px-2.5 py-1.5 bg-white/[0.04] border border-white/[0.07] rounded text-white/90 placeholder-white/15 focus:outline-none focus:border-white/20 transition-colors text-[0.72rem] tracking-wide font-mono"
                  placeholder="enter username" disabled={loading}
                />
              </div>
              {touched.username && !userOk && (
                <div className="ml-22 mt-1 flex items-center gap-1.5 pl-[88px]">
                  <div className="flex-1 h-[2px] rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-red-500/70 transition-all duration-200" style={{ width: `${userProgress}%` }} />
                  </div>
                  <span className="text-[0.55rem] text-red-400/80 whitespace-nowrap">required</span>
                </div>
              )}
            </div>

            {/* Password row */}
            <div>
              <div className="flex items-center gap-2">
                <label htmlFor="password" className="w-20 shrink-0 text-[0.6rem] tracking-[0.12em] uppercase text-white/45 font-medium">
                  Password
                </label>
                <div className="flex-1 relative">
                  <input
                    id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required
                    value={formData.password} onChange={handleChange}
                    className="w-full px-2.5 py-1.5 pr-7 bg-white/[0.04] border border-white/[0.07] rounded text-white/90 placeholder-white/15 focus:outline-none focus:border-white/20 transition-colors text-[0.72rem] tracking-wide font-mono"
                    placeholder="enter password" disabled={loading}
                  />
                  <button type="button" onClick={() => setShowPassword(p => !p)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    <EyeIcon />
                  </button>
                </div>
              </div>
              {touched.password && !passOk && (
                <div className="mt-1 flex items-center gap-1.5 pl-[88px]">
                  <div className="flex-1 h-[2px] rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-red-500/70 transition-all duration-200" style={{ width: `${passProgress}%` }} />
                  </div>
                  <span className="text-[0.55rem] text-red-400/80 whitespace-nowrap">required</span>
                </div>
              )}
            </div>

            {/* Errors */}
            {oauthError && (
              <p className="text-[0.6rem] text-yellow-400/80 tracking-wide px-1">{oauthError}</p>
            )}
            {error && (
              <p className="text-[0.6rem] text-red-400/80 tracking-wide px-1">Invalid username or password</p>
            )}

            {/* Forgot */}
            <div className="text-right">
              <Link to="/forgot-password" className="text-[0.58rem] text-white/35 hover:text-white/65 transition-colors tracking-wide">
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit" disabled={!isFormValid || loading}
              className="w-full py-1.5 rounded text-[0.68rem] tracking-[0.15em] uppercase font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ background: isFormValid && !loading ? '#ffffff' : 'rgba(255,255,255,0.08)', color: isFormValid && !loading ? '#0a0a0e' : 'rgba(255,255,255,0.4)' }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-1.5">
                  <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <div className="flex items-center my-2.5">
            <div className="flex-1 border-t border-white/[0.05]" />
            <span className="px-2 text-[0.55rem] tracking-wider text-white/25">or</span>
            <div className="flex-1 border-t border-white/[0.05]" />
          </div>

          <GoogleSignInButton text="Sign in with Google" action="login" />

          <div className="mt-2.5 pt-2.5 border-t border-white/[0.05] text-center">
            <p className="text-[0.58rem] tracking-wide text-white/35">
              No account?{' '}
              <Link to="/register" className="text-white/60 hover:text-white transition-colors uppercase tracking-wider">
                Create one
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center pt-3">
          <p className="text-[0.58rem] text-white/30">
            Read our <Link to="/privacy" className="underline hover:text-white/55">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
