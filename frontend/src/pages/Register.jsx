import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, selectAuth } from '../features/authSlice';
import IntrovertsBg from '../components/IntrovertsBg';
import EsoLogo from '../components/EsoLogo';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { usePageTitle } from '../hooks/usePageTitle';

/* ── helpers ──────────────────────────────────────────────────────────────── */

function passwordScore(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw)) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pw)) s++;
  return s; // 0–5
}

function passwordHint(pw) {
  if (!pw) return null;
  if (pw.length < 8) return 'Min 8 chars';
  if (!/[a-z]/.test(pw)) return 'Add lowercase';
  if (!/[A-Z]/.test(pw)) return 'Add uppercase';
  if (!/[0-9]/.test(pw)) return 'Add a number';
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pw)) return 'Add special char';
  return null;
}

const SCORE_COLOR = ['#ef4444', '#ef4444', '#f97316', '#eab308', '#22c55e', '#22c55e'];

const selectStyle = {
  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B5E59' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
  backgroundPosition: 'right 0.5rem center',
  backgroundRepeat: 'no-repeat',
  backgroundSize: '1em 1em',
};

/* ── component ────────────────────────────────────────────────────────────── */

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

  /* validation helpers — only computed after touch */
  const usernameOk = formData.username.trim().length >= 3;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const pwScore = passwordScore(formData.password);
  const pwOk = pwScore === 5;
  const confirmOk = formData.confirmPassword === formData.password && formData.confirmPassword.length > 0;

  const isFormValid = usernameOk && emailOk && pwOk && confirmOk;

  /* mini progress bar helpers */
  const usernameProgress = Math.min(100, (formData.username.trim().length / 3) * 100);
  const emailProgress = formData.email.length === 0 ? 0 : emailOk ? 100 : 50;

  const validate = () => {
    const errs = {};
    if (!usernameOk) errs.username = 'Min 3 characters';
    if (!emailOk) errs.email = 'Invalid email';
    if (!pwOk) errs.password = passwordHint(formData.password) || 'Weak password';
    if (!confirmOk) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      // mark all as touched to show errors
      setTouched({ username: true, email: true, password: true, confirmPassword: true });
      return;
    }
    const data = {
      username: formData.username.trim(),
      email: formData.email.trim(),
      password: formData.password,
    };
    if (formData.age) {
      data.age = { '18-24': 21, '25-34': 29, '35-44': 39, '45+': 50 }[formData.age];
    }
    if (formData.gender) data.gender = formData.gender;

    const result = await dispatch(register(data));
    if (register.fulfilled.match(result)) {
      setShowSuccess(true);
      setTimeout(() => navigate('/home'), 1500);
    }
  };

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

  /* ── Success screen ─────────────────────────────────────────────────────── */
  if (showSuccess && user) {
    return (
      <div className="relative min-h-screen flex items-center justify-center px-4">
        <div className="relative z-10 w-full max-w-xs">
          <div className="border border-white/10 rounded-xl p-8 text-center" style={{ background: 'rgba(10,10,14,0.85)', backdropFilter: 'blur(16px)' }}>
            <div className="w-12 h-12 mx-auto mb-4 border border-white/20 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-sm font-light tracking-[0.2em] text-white/80 mb-1 uppercase">Account Created</h2>
            <p className="text-[0.65rem] text-white/35 tracking-wide mb-4">Welcome, {user.username}</p>
            <div className="flex items-center justify-center gap-1.5 text-[0.6rem] text-white/30 uppercase tracking-widest">
              <div className="w-1 h-1 bg-white/30 rounded-full animate-pulse" />
              <span>Redirecting</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Form ───────────────────────────────────────────────────────────────── */
  /* reusable inline-row field builder */
  const FieldRow = ({ id, label, children, hint, hintColor, progress, progressColor, showBar }) => (
    <div>
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="w-24 shrink-0 text-[0.6rem] tracking-[0.1em] uppercase text-white/40 font-medium">
          {label}
        </label>
        {children}
      </div>
      {showBar && (
        <div className="mt-1 flex items-center gap-1.5 pl-[104px]">
          <div className="flex-1 h-[2px] rounded-full bg-white/10 overflow-hidden">
            <div className="h-full transition-all duration-300 rounded-full"
              style={{ width: `${progress}%`, background: progressColor }} />
          </div>
          {hint && <span className="text-[0.55rem] whitespace-nowrap" style={{ color: hintColor }}>{hint}</span>}
        </div>
      )}
    </div>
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
          <h1 className="text-base font-light tracking-[0.25em] uppercase text-white mt-2">Register</h1>
          <p className="text-[0.6rem] tracking-[0.18em] uppercase text-white/35 mt-0.5">Create your account</p>
        </div>

        <div className="border border-white/10 rounded-xl p-4" style={{ background: 'rgba(10,10,14,0.65)', backdropFilter: 'blur(16px)' }}>

          {error && (
            <div className="mb-3 px-2 py-1.5 rounded bg-red-500/8 border border-red-500/20">
              <p className="text-[0.6rem] text-red-400/80">{error.message || 'Registration failed'}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-2.5">

            {/* Username */}
            <FieldRow
              id="username" label="Username"
              showBar={touched.username}
              progress={usernameProgress}
              progressColor={usernameOk ? '#22c55e' : '#ef4444'}
              hint={!usernameOk ? 'Min 3 chars' : null}
              hintColor="#f87171"
            >
              <input
                id="username" name="username" type="text" required maxLength={30}
                value={formData.username} onChange={handleChange}
                className="flex-1 px-2.5 py-1.5 bg-white/[0.04] border border-white/[0.07] rounded text-white/90 placeholder-white/15 focus:outline-none focus:border-white/20 transition-colors text-[0.72rem] tracking-wide font-mono"
                placeholder="choose a username" disabled={loading}
              />
            </FieldRow>

            {/* Email */}
            <FieldRow
              id="email" label="Email"
              showBar={touched.email && formData.email.length > 0}
              progress={emailProgress}
              progressColor={emailOk ? '#22c55e' : '#ef4444'}
              hint={!emailOk && formData.email.length > 0 ? 'Invalid email' : null}
              hintColor="#f87171"
            >
              <input
                id="email" name="email" type="email" required autoComplete="email"
                value={formData.email} onChange={handleChange}
                className="flex-1 px-2.5 py-1.5 bg-white/[0.04] border border-white/[0.07] rounded text-white/90 placeholder-white/15 focus:outline-none focus:border-white/20 transition-colors text-[0.72rem] tracking-wide font-mono"
                placeholder="your@email.com" disabled={loading}
              />
            </FieldRow>

            {/* Password */}
            <div>
              <div className="flex items-center gap-2">
                <label htmlFor="password" className="w-24 shrink-0 text-[0.6rem] tracking-[0.1em] uppercase text-white/40 font-medium">
                  Password
                </label>
                <div className="flex-1 relative">
                  <input
                    id="password" name="password" type={showPassword ? 'text' : 'password'} required
                    value={formData.password} onChange={handleChange}
                    className="w-full px-2.5 py-1.5 pr-7 bg-white/[0.04] border border-white/[0.07] rounded text-white/90 placeholder-white/15 focus:outline-none focus:border-white/20 transition-colors text-[0.72rem] tracking-wide font-mono"
                    placeholder="secure password" disabled={loading}
                  />
                  <button type="button" onClick={() => setShowPassword(p => !p)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors"
                    aria-label={showPassword ? 'Hide' : 'Show'}>
                    <EyeIcon />
                  </button>
                </div>
              </div>
              {/* strength bar — only while typing */}
              {touched.password && formData.password.length > 0 && (
                <div className="mt-1 flex items-center gap-1.5 pl-[104px]">
                  <div className="flex-1 h-[2px] rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full transition-all duration-300 rounded-full"
                      style={{ width: `${(pwScore / 5) * 100}%`, background: SCORE_COLOR[pwScore] }} />
                  </div>
                  {passwordHint(formData.password) && (
                    <span className="text-[0.55rem] text-orange-400/80 whitespace-nowrap">
                      {passwordHint(formData.password)}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <FieldRow
              id="confirmPassword" label="Confirm"
              showBar={touched.confirmPassword && formData.confirmPassword.length > 0}
              progress={confirmOk ? 100 : Math.min(90, (formData.confirmPassword.length / formData.password.length) * 100) || 0}
              progressColor={confirmOk ? '#22c55e' : '#ef4444'}
              hint={!confirmOk && formData.confirmPassword.length > 0 ? "Doesn't match" : null}
              hintColor="#f87171"
            >
              <input
                id="confirmPassword" name="confirmPassword" type={showPassword ? 'text' : 'password'} required
                value={formData.confirmPassword} onChange={handleChange}
                className="flex-1 px-2.5 py-1.5 bg-white/[0.04] border border-white/[0.07] rounded text-white/90 placeholder-white/15 focus:outline-none focus:border-white/20 transition-colors text-[0.72rem] tracking-wide font-mono"
                placeholder="re-enter password" disabled={loading}
              />
            </FieldRow>

            {/* Age + Gender inline */}
            <div className="flex items-center gap-2">
              <label htmlFor="age" className="w-24 shrink-0 text-[0.6rem] tracking-[0.1em] uppercase text-white/40 font-medium">
                Age
              </label>
              <select id="age" name="age" value={formData.age} onChange={handleChange} disabled={loading}
                style={selectStyle}
                className="w-20 px-2 py-1.5 pr-5 bg-white/[0.04] border border-white/[0.07] rounded text-white/70 text-[0.68rem] focus:outline-none focus:border-white/20 transition-colors appearance-none font-mono">
                <option value="" className="bg-neutral-900">—</option>
                <option value="18-24" className="bg-neutral-900">18–24</option>
                <option value="25-34" className="bg-neutral-900">25–34</option>
                <option value="35-44" className="bg-neutral-900">35–44</option>
                <option value="45+" className="bg-neutral-900">45+</option>
              </select>
              <label htmlFor="gender" className="text-[0.6rem] tracking-[0.1em] uppercase text-white/40 font-medium ml-1">
                Gender
              </label>
              <select id="gender" name="gender" value={formData.gender} onChange={handleChange} disabled={loading}
                style={selectStyle}
                className="w-24 px-2 py-1.5 pr-5 bg-white/[0.04] border border-white/[0.07] rounded text-white/70 text-[0.68rem] focus:outline-none focus:border-white/20 transition-colors appearance-none font-mono">
                <option value="" className="bg-neutral-900">—</option>
                <option value="male" className="bg-neutral-900">Male</option>
                <option value="female" className="bg-neutral-900">Female</option>
                <option value="other" className="bg-neutral-900">Other</option>
              </select>
            </div>

            {/* Submit */}
            <button
              type="submit" disabled={loading}
              className="w-full py-1.5 mt-1 rounded text-[0.68rem] tracking-[0.15em] uppercase font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: isFormValid && !loading ? '#ffffff' : 'rgba(255,255,255,0.08)', color: isFormValid && !loading ? '#0a0a0e' : 'rgba(255,255,255,0.4)' }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-1.5">
                  <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating
                </span>
              ) : 'Create account'}
            </button>
          </form>

          <div className="flex items-center my-2.5">
            <div className="flex-1 border-t border-white/[0.05]" />
            <span className="px-2 text-[0.55rem] tracking-wider text-white/25">or</span>
            <div className="flex-1 border-t border-white/[0.05]" />
          </div>

          <GoogleSignInButton text="Sign up with Google" action="register" />

          <div className="mt-2.5 pt-2.5 border-t border-white/[0.05] text-center">
            <p className="text-[0.58rem] tracking-wide text-white/35">
              Have an account?{' '}
              <Link to="/login" className="text-white/60 hover:text-white transition-colors uppercase tracking-wider">
                Sign in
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

export default Register;
