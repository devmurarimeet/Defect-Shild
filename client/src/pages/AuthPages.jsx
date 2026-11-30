import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import { Shield, ArrowLeft, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { Button, ErrorBanner } from '../components/common/UI';

const AuthShield3D = lazy(() => import('../components/3d/AuthShield3D'));

function LightInput({ label, error, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-xs font-semibold text-[#171A3B]">{label}</span>}
      <input
        className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-white border border-[#E5E7EB] text-[#171A3B] placeholder:text-[#64748B]/60 focus:border-[#7138E8] focus:ring-2 focus:ring-[#7138E8]/15 focus:outline-none transition-all ${className}`}
        {...props}
      />
      {error && <span className="block text-xs font-medium text-[#EF4444]">{error}</span>}
    </label>
  );
}

function PasswordField({ label, value, onChange, placeholder = '••••••••', required = true, minLength }) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-semibold text-[#171A3B]">{label}</span>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          required={required}
          minLength={minLength}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-lg bg-white border border-[#E5E7EB] text-[#171A3B] placeholder:text-[#64748B]/60 focus:border-[#7138E8] focus:ring-2 focus:ring-[#7138E8]/15 focus:outline-none transition-all"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#171A3B] cursor-pointer"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </label>
  );
}

function FullPageAuthShell({ children, mode = 'login', badgeText = 'Protected Developer Workspace' }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#F3F0FF] via-[#FFFFFF] to-[#EDE9FE] text-[#171A3B]">
        {/* Full-Page Top Navigation */}
        <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5 font-extrabold text-[#171A3B]">
            <div className="w-9 h-9 rounded-xl bg-[#7138E8] flex items-center justify-center shadow-sm shadow-[#7138E8]/30">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-lg tracking-tight">Defect Shield</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#7138E8]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Link>
            <div className="inline-flex rounded-lg bg-white border border-[#E5E7EB] p-1 shadow-xs">
              <Link
                to="/login"
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  mode === 'login' ? 'bg-[#7138E8] text-white' : 'text-[#64748B] hover:text-[#171A3B]'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  mode === 'register' ? 'bg-[#7138E8] text-white' : 'text-[#64748B] hover:text-[#171A3B]'
                }`}
              >
                Create Account
              </Link>
            </div>
          </div>
        </header>

        {/* Full-Page Main Showcase + Form Card */}
        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-6xl bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_24px_70px_-16px_rgba(113,56,232,0.18)] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Left 3D Visual Showcase */}
            <div className="lg:col-span-6 bg-[#F3F0FF]/80 p-8 sm:p-10 flex flex-col justify-center items-center border-b lg:border-b-0 lg:border-r border-[#E5E7EB] space-y-6">
              <Suspense
                fallback={
                  <div className="w-full max-w-md h-72 rounded-2xl bg-white/70 border border-[#E5E7EB] flex items-center justify-center text-xs text-[#64748B]">
                    Loading 3D Visual...
                  </div>
                }
              >
                <AuthShield3D />
              </Suspense>

              <div className="text-center max-w-md space-y-2 pt-2">
                <span className="inline-block px-3 py-1 rounded-full bg-white border border-[#E5E7EB] text-xs font-semibold text-[#7138E8]">
                  {badgeText}
                </span>
                <h2 className="text-xl font-extrabold text-[#171A3B]">
                  Find Bugs. Fix Faster. Build Better.
                </h2>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Structured root-cause analysis, developer-approved code diffs, and project defect tracking in one secure workspace.
                </p>
              </div>
            </div>

            {/* Right Form Panel */}
            <div className="lg:col-span-6 p-7 sm:p-12 flex flex-col justify-center bg-white">
              <div className="w-full max-w-md mx-auto space-y-5">{children}</div>
            </div>
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(() => localStorage.getItem('ds_remember_email') || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem('ds_remember_email')));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await login(email, password);
      if (rememberMe) {
        localStorage.setItem('ds_remember_email', email);
      } else {
        localStorage.removeItem('ds_remember_email');
      }
      setSuccess('Authenticated! Redirecting to workspace...');
      navigate('/app/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FullPageAuthShell mode="login" badgeText="Secure Session Authentication">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171A3B]">Welcome Back!</h1>
        <p className="text-sm text-[#64748B]">Sign in to Defect Shield.</p>
      </div>

      <ErrorBanner message={error} />
      {success && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-[#16A34A]/10 border border-[#16A34A]/30 text-xs font-medium text-[#16A34A]">
          <CheckCircle2 className="w-4 h-4" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <LightInput
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="dev@company.com"
        />

        <PasswordField
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 text-[#64748B] cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-[#E5E7EB] text-[#7138E8] focus:ring-[#7138E8]"
            />
            <span>Remember Me</span>
          </label>
          <Link to="/forgot-password" className="font-semibold text-[#7138E8] hover:underline">
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>

        <button
          type="button"
          onClick={() => {
            setEmail('demo@defectshield.dev');
            setPassword('DemoShield123!');
            setError('');
          }}
          className="w-full py-2 px-3 rounded-lg border border-[#E5E7EB] bg-[#F3F0FF]/70 hover:bg-[#F3F0FF] text-xs font-semibold text-[#7138E8] transition-colors cursor-pointer"
        >
          Fill Demo Credentials (demo@defectshield.dev)
        </button>
      </form>

      <p className="text-xs text-center text-[#64748B]">
        Don't have an account?{' '}
        <Link to="/register" className="text-[#7138E8] font-semibold hover:underline">
          Create Account
        </Link>
      </p>
    </FullPageAuthShell>
  );
}

function getPasswordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['bg-[#E5E7EB]', 'bg-[#EF4444]', 'bg-[#F59E0B]', 'bg-[#7138E8]', 'bg-[#16A34A]'];
  return { score, label: labels[score], color: colors[score] };
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreed) {
      setError('Please agree to the Terms and Conditions to create an account.');
      return;
    }
    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/app/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FullPageAuthShell mode="register" badgeText="Create Your Debugging Workspace">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171A3B]">Create your account</h1>
        <p className="text-sm text-[#64748B]">Start analyzing defects and shipping safer code.</p>
      </div>

      <ErrorBanner message={error} />

      <form onSubmit={handleSubmit} className="space-y-4">
        <LightInput
          label="Full Name"
          type="text"
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Maya Lin"
        />

        <LightInput
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="maya@studio.dev"
        />

        <div className="space-y-2">
          <PasswordField
            label="Password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 8 chars, include letters & numbers"
          />
          {password.length > 0 && (
            <div className="space-y-1">
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`h-1.5 rounded-full transition-colors ${
                      strength.score >= step ? strength.color : 'bg-[#E5E7EB]'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] font-medium text-[#64748B]">
                Password strength: <span className="text-[#171A3B]">{strength.label}</span>
              </p>
            </div>
          )}
        </div>

        <PasswordField
          label="Confirm Password"
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your password"
        />

        <label className="flex items-start gap-2.5 text-xs text-[#64748B] cursor-pointer">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 rounded border-[#E5E7EB] text-[#7138E8] focus:ring-[#7138E8]"
          />
          <span>
            I agree to the <span className="font-semibold text-[#171A3B]">Terms and Conditions</span> and workspace security guidelines.
          </span>
        </label>

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? 'Creating account...' : 'Create Account'}
        </Button>
      </form>

      <p className="text-xs text-center text-[#64748B]">
        Already have an account?{' '}
        <Link to="/login" className="text-[#7138E8] font-semibold hover:underline">
          Sign In
        </Link>
      </p>
    </FullPageAuthShell>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [devToken, setDevToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.data.message);
      if (data.data.resetToken) setDevToken(data.data.resetToken);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FullPageAuthShell mode="login" badgeText="Account Recovery">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-extrabold text-[#171A3B]">Reset your password</h1>
        <p className="text-sm text-[#64748B]">Enter your account email to generate a reset token.</p>
      </div>
      <ErrorBanner message={error} />
      {message && (
        <div className="p-3.5 rounded-lg bg-[#F3F0FF] border border-[#9B6DFF]/30 text-xs text-[#171A3B] space-y-1">
          <p>{message}</p>
          {devToken && <p className="font-mono break-all text-[#7138E8]">Dev Reset Token: {devToken}</p>}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <LightInput
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="dev@company.com"
        />
        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? 'Generating...' : 'Send Reset Instructions'}
        </Button>
      </form>
      <div className="flex justify-between text-xs">
        <Link to="/reset-password" className="text-[#7138E8] font-semibold hover:underline">
          Have a reset token?
        </Link>
        <Link to="/login" className="text-[#64748B] hover:underline">
          Back to Sign In
        </Link>
      </div>
    </FullPageAuthShell>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      setSuccess(data.data.message);
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FullPageAuthShell mode="login" badgeText="Password Reset">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-extrabold text-[#171A3B]">Set new password</h1>
        <p className="text-sm text-[#64748B]">Paste your reset token and choose a strong password.</p>
      </div>
      <ErrorBanner message={error} />
      {success && (
        <div className="p-3 rounded-lg bg-[#16A34A]/10 border border-[#16A34A]/30 text-xs text-[#16A34A]">
          {success}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <LightInput label="Reset Token" required value={token} onChange={(e) => setToken(e.target.value)} />
        <PasswordField label="New Password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? 'Updating...' : 'Reset Password'}
        </Button>
      </form>
    </FullPageAuthShell>
  );
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-email', { token });
      setSuccess(data.data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FullPageAuthShell mode="login" badgeText="Email Verification">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-extrabold text-[#171A3B]">Verify email address</h1>
        <p className="text-sm text-[#64748B]">Enter the verification token issued for your account.</p>
      </div>
      <ErrorBanner message={error} />
      {success && (
        <div className="p-3 rounded-lg bg-[#16A34A]/10 border border-[#16A34A]/30 text-xs text-[#16A34A]">
          {success}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <LightInput label="Verification Token" required value={token} onChange={(e) => setToken(e.target.value)} />
        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? 'Verifying...' : 'Verify Email'}
        </Button>
      </form>
      <div className="text-xs text-center">
        <Link to="/login" className="text-[#7138E8] font-semibold hover:underline">
          Return to Sign In
        </Link>
      </div>
    </FullPageAuthShell>
  );
}
