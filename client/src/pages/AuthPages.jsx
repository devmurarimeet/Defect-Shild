import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { Button, Card, Input, ErrorBanner } from '../components/common/UI';

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-10 bg-[var(--bg-primary)]">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <div className="w-7 h-7 rounded-md bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/40 flex items-center justify-center">
              <Shield className="w-4 h-4 text-[var(--accent-primary)]" />
            </div>
            <span className="font-display">Defect Shield</span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>

        <Card padding="p-6" className="space-y-5">
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">{title}</h1>
            {subtitle && <p className="text-xs text-[var(--text-secondary)] mt-1">{subtitle}</p>}
          </div>
          {children}
        </Card>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/app/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Sign in to Defect Shield" subtitle="Access your debugging workspace and defect history.">
      <ErrorBanner message={error} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="dev@company.com"
        />
        <Input
          label="Password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
        <div className="flex items-center justify-between text-xs">
          <Link to="/forgot-password" className="text-[var(--accent-primary)] hover:underline">
            Forgot password?
          </Link>
          <Link to="/verify-email" className="text-[var(--text-secondary)] hover:underline">
            Verify email
          </Link>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>
      <p className="text-xs text-center text-[var(--text-secondary)]">
        New to Defect Shield?{' '}
        <Link to="/register" className="text-[var(--accent-primary)] font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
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
    <AuthShell title="Create your workspace" subtitle="Start analyzing errors and tracking defects with AI.">
      <ErrorBanner message={error} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          type="text"
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Maya Lin"
        />
        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="maya@studio.dev"
        />
        <Input
          label="Password"
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min 8 chars, include letters & numbers"
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creating account...' : 'Start Debugging'}
        </Button>
      </form>
      <p className="text-xs text-center text-[var(--text-secondary)]">
        Already have an account?{' '}
        <Link to="/login" className="text-[var(--accent-primary)] font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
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
    <AuthShell title="Reset your password" subtitle="Enter your account email to generate a reset token.">
      <ErrorBanner message={error} />
      {message && (
        <div className="p-3 rounded-md bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/30 text-xs text-[var(--text-primary)] space-y-1">
          <p>{message}</p>
          {devToken && (
            <p className="font-mono break-all text-[var(--accent-secondary)]">
              Dev Reset Token: {devToken}
            </p>
          )}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="dev@company.com"
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Generating...' : 'Send Reset Instructions'}
        </Button>
      </form>
      <div className="flex justify-between text-xs">
        <Link to="/reset-password" className="text-[var(--accent-primary)] hover:underline">
          Have a reset token?
        </Link>
        <Link to="/login" className="text-[var(--text-secondary)] hover:underline">
          Back to Sign In
        </Link>
      </div>
    </AuthShell>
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
    <AuthShell title="Set new password" subtitle="Paste your reset token and choose a strong password.">
      <ErrorBanner message={error} />
      {success && (
        <div className="p-3 rounded-md bg-[#22C55E]/15 border border-[#22C55E]/35 text-xs text-[#22C55E]">
          {success}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Reset Token" required value={token} onChange={(e) => setToken(e.target.value)} />
        <Input
          label="New Password"
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Updating...' : 'Reset Password'}
        </Button>
      </form>
    </AuthShell>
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
    <AuthShell title="Verify email address" subtitle="Enter the verification token issued for your account.">
      <ErrorBanner message={error} />
      {success && (
        <div className="p-3 rounded-md bg-[#22C55E]/15 border border-[#22C55E]/35 text-xs text-[#22C55E]">
          {success}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Verification Token" required value={token} onChange={(e) => setToken(e.target.value)} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Verifying...' : 'Verify Email'}
        </Button>
      </form>
      <div className="text-xs text-center">
        <Link to="/login" className="text-[var(--accent-primary)] hover:underline">
          Return to Sign In
        </Link>
      </div>
    </AuthShell>
  );
}
