import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, selectAuth } from '../features/authSlice';
import IntrovertsBg from '../components/IntrovertsBg';
import EsoLogo from '../components/EsoLogo';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { usePageTitle } from '../hooks/usePageTitle';

/* ─── helpers ────────────────────────────────────────────────────────────── */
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
const SCORE_COLOR = ['#ef4444', '#ef4444', '#f97316', '#eab308', '#22c55e', '#22c55e'];

/* ─── shared style tokens ────────────────────────────────────────────────── */
const INPUT =
  'flex-1 min-w-0 px-3 py-2 rounded-md text-[0.78rem] tracking-wide font-mono ' +
  'bg-[#0d0d14] border border-white/10 text-white/85 placeholder-white/20 ' +
  'focus:outline-none focus:border-white/35 focus:bg-[#111119] transition-all';

const LABEL = 'w-24 shrink-0 text-[0.62rem] tracking-[0.14em] uppercase font-semibold text-white/50';

const SELECT_BG = `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23555' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`;

/* ─── sub-components ─────────────────────────────────────────────────────── */
function ProgressHint({ progress, hint, color, indent = 0 }) {
  return (
    <div className="flex items-center gap-2" style={{ paddingLeft: indent + 12 }}>
      <div className="flex-1 h-[2px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
        <div className="h-full rounded-full transition-all duration-300"
          style={{ width: `${Math.max(progress, hint ? 8 : 0)}%`, background: color }} />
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

/* ─── component ──────────────────────────────────────────────────────────── */
function Register() {
  usePageTitle('Register');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading, error } = useSelector(selectAuth);

  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    username: '', email: '', password: '', confirmPassword: '', age: '', gender: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (isAuthenticated && !showSuccess) navigate('/home');
  }, [isAuthenticated, navigate, showSuccess]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(p => ({ ...p, [name]: value }));
    if (!touched[name]) setTouched(p => ({ ...p, [name]: true }));
  };

  const score     = pwScore(formData.password);
  const usernameOk = formData.username.trim().length >= 3;
  const emailOk    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const pwOk       = score === 5;
  const confirmOk  = formData.confirmPassword === formData.password && formData.confirmPassword.length > 0;
  const isFormValid = usernameOk && emailOk && pwOk && confirmOk;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ username: true, email: true, password: true, confirmPassword: true });
    if (!isFormValid) return;

    const data = {
      username: formData.username.trim(),
      email: formData.email.trim(),
      password: formData.password,
    };
    if (formData.age)    data.age    = { '18-24': 21, '25-34': 29, '35-44': 39, '45+': 50 }[formData.age];
    if (formData.gender) data.gender = formData.gender;

    const result = await dispatch(register(data));
    if (register.fulfilled.match(result)) {
      setShowSuccess(true);
      setTimeout(() => navigate('/home'), 1500);
    }
  };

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

  /* ── Success ── */
  if (showSuccess && user) {
    return (
      <div className="relative min-h-screen flex items-center justify-center px-5 font-mono">
        <div className="absolute inset-0"><IntrovertsBg /></div>
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 w-full max-w-xs">
          <div className="rounded-2xl p-10 text-center"
            style={{
              background: 'rgba(16, 14, 22, 0.90)',
              border: '1px solid rgba(255,255,255,0.09)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
            }}>
            <div className="w-14 h-14 mx-auto mb-5 rounded-full flex items-center justify-center"
              style={{ border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.04)' }}>
              <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-sm font-light tracking-[0.25em] text-white uppercase mb-1">Account Created</h2>
            <p className="text-[0.65rem] text-white/35 tracking-wide mb-6">Welcome, {user.username}</p>
            <div className="flex items-center justify-center gap-2 text-[0.6rem] text-white/25 uppercase tracking-widest">
              <div className="w-1.5 h-1.5 rounded-full bg-white/25 animate-pulse" />
              <span>Redirecting</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Form ── */
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden font-mono">
      <div className="absolute inset-0 z-0"><IntrovertsBg /></div>
      <div className="absolute inset-0 z-10 bg-black/50" />

      <div className="relative z-20 w-full max-w-sm px-5 py-10 mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4 opacity-90 hover:opacity-100 transition-opacity">
            <EsoLogo className="h-11 w-auto mx-auto" />
          </Link>
          <h1 className="text-lg font-light tracking-[0.3em] uppercase text-white mb-1">Register</h1>
          <p className="text-[0.62rem] tracking-[0.22em] uppercase text-white/35">Create your account</p>
        </div>

        {/* Card */}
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
          {error && (
            <div className="mb-4 px-3 py-2 rounded-lg bg-red-500/8 border border-red-500/20">
              <p className="text-[0.65rem] text-red-400">{error.message || 'Registration failed'}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">

            {/* Username */}
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <label htmlFor="reg-username" className={LABEL}>Username</label>
                <input id="reg-username" name="username" type="text" required maxLength={30}
                  value={formData.username} onChange={handleChange}
                  className={INPUT} placeholder="choose a username" disabled={loading} />
              </div>
              {touched.username && (
                <ProgressHint
                  progress={Math.min(100, (formData.username.trim().length / 3) * 100)}
                  hint={!usernameOk ? 'Min 3 chars' : null}
                  color={usernameOk ? '#22c55e' : '#ef4444'}
                  indent={96}
                />
              )}
            </div>

            {/* Email */}
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <label htmlFor="reg-email" className={LABEL}>Email</label>
                <input id="reg-email" name="email" type="email" required autoComplete="email"
                  value={formData.email} onChange={handleChange}
                  className={INPUT} placeholder="your@email.com" disabled={loading} />
              </div>
              {touched.email && formData.email.length > 0 && (
                <ProgressHint
                  progress={emailOk ? 100 : 40}
                  hint={!emailOk ? 'Invalid email' : null}
                  color={emailOk ? '#22c55e' : '#ef4444'}
                  indent={96}
                />
              )}
            </div>

            {/* Password */}
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <label htmlFor="reg-password" className={LABEL}>Password</label>
                <div className="flex-1 relative">
                  <input id="reg-password" name="password"
                    type={showPassword ? 'text' : 'password'} required
                    value={formData.password} onChange={handleChange}
                    className={`${INPUT} flex-1 w-full pr-9`}
                    placeholder="secure password" disabled={loading} />
                  <button type="button" onClick={() => setShowPassword(p => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors"
                    aria-label={showPassword ? 'Hide' : 'Show'}>
                    {showPassword ? <EyeOff /> : <EyeOn />}
                  </button>
                </div>
              </div>
              {/* strength bar — only while typing */}
              {touched.password && formData.password.length > 0 && (
                <ProgressHint
                  progress={(score / 5) * 100}
                  hint={pwHint(formData.password)}
                  color={SCORE_COLOR[score]}
                  indent={96}
                />
              )}
            </div>

            {/* Confirm */}
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <label htmlFor="reg-confirm" className={LABEL}>Confirm</label>
                <input id="reg-confirm" name="confirmPassword"
                  type={showPassword ? 'text' : 'password'} required
                  value={formData.confirmPassword} onChange={handleChange}
                  className={INPUT} placeholder="re-enter password" disabled={loading} />
              </div>
              {touched.confirmPassword && formData.confirmPassword.length > 0 && (
                <ProgressHint
                  progress={confirmOk ? 100 : Math.min(85,
                    formData.password.length
                      ? (formData.confirmPassword.length / formData.password.length) * 100
                      : 0)}
                  hint={!confirmOk ? "Doesn't match" : null}
                  color={confirmOk ? '#22c55e' : '#ef4444'}
                  indent={96}
                />
              )}
            </div>

            {/* Age + Gender */}
            <div className="flex items-center gap-3 pt-0.5">
              <label htmlFor="reg-age" className={LABEL}>Age</label>
              <select id="reg-age" name="age" value={formData.age} onChange={handleChange}
                disabled={loading}
                className="w-20 px-2.5 py-2 rounded-md text-[0.72rem] font-mono appearance-none
                  bg-[#0d0d14] border border-white/10 text-white/70
                  focus:outline-none focus:border-white/30 transition-all"
                style={{
                  backgroundImage: SELECT_BG,
                  backgroundPosition: 'right 0.4rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '1em 1em',
                }}>
                <option value="" className="bg-neutral-900">—</option>
                <option value="18-24" className="bg-neutral-900">18–24</option>
                <option value="25-34" className="bg-neutral-900">25–34</option>
                <option value="35-44" className="bg-neutral-900">35–44</option>
                <option value="45+"   className="bg-neutral-900">45+</option>
              </select>

              <label htmlFor="reg-gender"
                className="text-[0.62rem] tracking-[0.14em] uppercase font-semibold text-white/50 ml-1">
                Gender
              </label>
              <select id="reg-gender" name="gender" value={formData.gender} onChange={handleChange}
                disabled={loading}
                className="flex-1 px-2.5 py-2 rounded-md text-[0.72rem] font-mono appearance-none
                  bg-[#0d0d14] border border-white/10 text-white/70
                  focus:outline-none focus:border-white/30 transition-all"
                style={{
                  backgroundImage: SELECT_BG,
                  backgroundPosition: 'right 0.4rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '1em 1em',
                }}>
                <option value="" className="bg-neutral-900">—</option>
                <option value="male"   className="bg-neutral-900">Male</option>
                <option value="female" className="bg-neutral-900">Female</option>
                <option value="other"  className="bg-neutral-900">Other</option>
              </select>
            </div>

            {/* Submit */}
            <button
              type="submit" disabled={loading}
              className="w-full py-2.5 mt-1 rounded-lg text-[0.72rem] tracking-[0.18em] uppercase font-semibold transition-all duration-200"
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
                  Creating
                </span>
              ) : 'Create account'}
            </button>
          </form>

          <Divider />
          <GoogleSignInButton text="Sign up with Google" action="register" />

          <div className="mt-4 pt-4 border-t border-white/[0.06] text-center">
            <p className="text-[0.62rem] text-white/35 tracking-wide">
              Have an account?{' '}
              <Link to="/login"
                className="text-white/65 hover:text-white transition-colors uppercase tracking-wider font-semibold">
                Sign in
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

export default Register;
