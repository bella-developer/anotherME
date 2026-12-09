import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, selectAuth } from '../features/authSlice';
import IntrovertsBg from '../components/IntrovertsBg';
import EsoLogo from '../components/EsoLogo';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { usePageTitle } from '../hooks/usePageTitle';

/* ─── password strength ───────────────────────────────────────────────────── */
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

/* ─── icons ───────────────────────────────────────────────────────────────── */
function UserIcon() {
  return (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"
      style={{ color: 'rgba(255,255,255,0.28)' }}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"
      style={{ color: 'rgba(255,255,255,0.28)' }}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"
      style={{ color: 'rgba(255,255,255,0.28)' }}>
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

/* ─── shared input row ────────────────────────────────────────────────────── */
function InputRow({ label, icon, children, hint, hintColor, strengthPct }) {
  return (
    <div>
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
      {/* Inline strength/validation bar */}
      {(hint || strengthPct !== undefined) && (
        <div className="flex items-center gap-2 px-4 pt-1 pb-0.5">
          {strengthPct !== undefined && (
            <div className="flex-1 h-[2px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
              <div className="h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.max(strengthPct, hint ? 6 : 0)}%`, background: hintColor }} />
            </div>
          )}
          {hint && (
            <span className="text-[0.56rem] font-mono whitespace-nowrap" style={{ color: hintColor }}>{hint}</span>
          )}
        </div>
      )}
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

function StarOrnament() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ display: 'inline-block' }}>
      <path d="M9 0 L10.2 7.8 L18 9 L10.2 10.2 L9 18 L7.8 10.2 L0 9 L7.8 7.8 Z"
        fill="#f97316" />
    </svg>
  );
}

const SELECT_BG = `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23666' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`;

/* ─── component ───────────────────────────────────────────────────────────── */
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

  /* ── Success screen ── */
  if (showSuccess && user) {
    return (
      <div className="relative min-h-screen flex items-center justify-center px-5 font-mono">
        <div className="absolute inset-0"><IntrovertsBg /></div>
        <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.52)' }} />
        <div className="relative z-10 w-full" style={{ maxWidth: '340px' }}>
          <div className="text-center p-10"
            style={{
              background: 'rgba(10,8,16,0.72)',
              border: '1px solid rgba(255,255,255,0.13)',
              borderRadius: '4px',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}>
            <div className="w-14 h-14 mx-auto mb-5 rounded-full flex items-center justify-center"
              style={{ border: '1px solid rgba(249,115,22,0.3)', background: 'rgba(249,115,22,0.06)' }}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                style={{ color: '#f97316' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-sm font-light tracking-[0.25em] uppercase mb-1"
              style={{ color: '#ffffff' }}>Account Created</h2>
            <p className="text-[0.65rem] mb-6"
              style={{ color: 'rgba(255,255,255,0.3)' }}>Welcome, {user.username}</p>
            <div className="flex items-center justify-center gap-2 text-[0.6rem] uppercase tracking-widest"
              style={{ color: 'rgba(255,255,255,0.22)' }}>
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#f97316' }} />
              <span>Redirecting</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Form ── */
  const inputCls = "placeholder-white/25 bg-transparent outline-none border-none flex-1 text-[0.72rem] tracking-wide font-mono min-w-0";
  const inputStyle = { color: 'rgba(255,255,255,0.75)' };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden font-mono py-8">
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
          Register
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
          Begin Your Journey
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
          {error && (
            <div className="px-4 py-2.5" style={{ background: 'rgba(239,68,68,0.08)', borderBottom: '1px solid rgba(239,68,68,0.18)' }}>
              <p className="text-[0.65rem] font-mono" style={{ color: '#f87171' }}>
                {error.message || 'Registration failed'}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Username */}
            <InputRow
              label="USERNAME" icon={<UserIcon />}
              hint={touched.username && !usernameOk ? 'Min 3 chars' : null}
              hintColor={usernameOk ? '#22c55e' : '#ef4444'}
              strengthPct={touched.username ? Math.min(100, (formData.username.trim().length / 3) * 100) : undefined}
            >
              <input name="username" type="text" required maxLength={30}
                value={formData.username} onChange={handleChange}
                placeholder="choose a username" disabled={loading}
                className={inputCls} style={inputStyle}
              />
            </InputRow>

            {/* Email */}
            <InputRow
              label="EMAIL" icon={<MailIcon />}
              hint={touched.email && formData.email.length > 0 && !emailOk ? 'Invalid email' : null}
              hintColor={emailOk ? '#22c55e' : '#ef4444'}
              strengthPct={touched.email && formData.email.length > 0 ? (emailOk ? 100 : 40) : undefined}
            >
              <input name="email" type="email" required autoComplete="email"
                value={formData.email} onChange={handleChange}
                placeholder="your@email.com" disabled={loading}
                className={inputCls} style={inputStyle}
              />
            </InputRow>

            {/* Password */}
            <InputRow
              label="PASSWORD" icon={<LockIcon />}
              hint={touched.password && formData.password.length > 0 ? pwHint(formData.password) : null}
              hintColor={SCORE_COLOR[score]}
              strengthPct={touched.password && formData.password.length > 0 ? (score / 5) * 100 : undefined}
            >
              <input name="password"
                type={showPassword ? 'text' : 'password'} required
                value={formData.password} onChange={handleChange}
                placeholder="secure password" disabled={loading}
                className={inputCls} style={inputStyle}
              />
              <button type="button" onClick={() => setShowPassword(p => !p)}
                className="shrink-0 transition-colors hover:text-white/70"
                style={{ color: 'rgba(255,255,255,0.3)' }}
                aria-label={showPassword ? 'Hide' : 'Show'}>
                {showPassword ? <EyeOff /> : <EyeOn />}
              </button>
            </InputRow>

            {/* Confirm */}
            <InputRow
              label="CONFIRM" icon={<LockIcon />}
              hint={touched.confirmPassword && formData.confirmPassword.length > 0 && !confirmOk ? "Doesn't match" : null}
              hintColor={confirmOk ? '#22c55e' : '#ef4444'}
              strengthPct={touched.confirmPassword && formData.confirmPassword.length > 0
                ? (confirmOk ? 100 : Math.min(85,
                    formData.password.length
                      ? (formData.confirmPassword.length / formData.password.length) * 100
                      : 0))
                : undefined}
            >
              <input name="confirmPassword"
                type={showPassword ? 'text' : 'password'} required
                value={formData.confirmPassword} onChange={handleChange}
                placeholder="re-enter password" disabled={loading}
                className={inputCls} style={inputStyle}
              />
            </InputRow>

            {/* Age + Gender in one row */}
            <div className="flex items-center px-4 py-2.5 gap-3"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <span className="text-[0.6rem] tracking-[0.14em] uppercase font-bold font-mono shrink-0"
                style={{ color: 'rgba(255,255,255,0.7)' }}>Age</span>
              <select name="age" value={formData.age} onChange={handleChange} disabled={loading}
                className="text-[0.68rem] font-mono appearance-none py-0.5 px-1.5 rounded"
                style={{
                  width: '70px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(255,255,255,0.65)',
                  outline: 'none',
                  backgroundImage: SELECT_BG,
                  backgroundPosition: 'right 0.3rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '0.9em 0.9em',
                }}>
                <option value="" className="bg-neutral-900">—</option>
                <option value="18-24" className="bg-neutral-900">18–24</option>
                <option value="25-34" className="bg-neutral-900">25–34</option>
                <option value="35-44" className="bg-neutral-900">35–44</option>
                <option value="45+"   className="bg-neutral-900">45+</option>
              </select>

              <span className="text-[0.6rem] tracking-[0.14em] uppercase font-bold font-mono shrink-0 ml-1"
                style={{ color: 'rgba(255,255,255,0.7)' }}>Gender</span>
              <select name="gender" value={formData.gender} onChange={handleChange} disabled={loading}
                className="flex-1 text-[0.68rem] font-mono appearance-none py-0.5 px-1.5 rounded"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(255,255,255,0.65)',
                  outline: 'none',
                  backgroundImage: SELECT_BG,
                  backgroundPosition: 'right 0.3rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '0.9em 0.9em',
                }}>
                <option value="" className="bg-neutral-900">—</option>
                <option value="male"   className="bg-neutral-900">Male</option>
                <option value="female" className="bg-neutral-900">Female</option>
                <option value="other"  className="bg-neutral-900">Other</option>
              </select>
            </div>

            {/* Submit */}
            <div className="px-4 py-4">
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
                    Creating
                  </span>
                ) : 'Create Account'}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="px-4">
            <Divider />
          </div>

          {/* Google */}
          <div className="px-4 pb-4">
            <GoogleSignInButton text="Sign up with Google" action="register" />
          </div>

          {/* Footer */}
          <div className="px-4 pb-4 text-center" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-[0.62rem] font-mono pt-3" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Have an account?{' '}
              <Link to="/login"
                className="uppercase tracking-wider font-bold transition-colors hover:text-white/80"
                style={{ color: '#f97316' }}>
                Sign In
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

export default Register;
