import { useState } from 'react';
import { Check, Copy, AlertTriangle } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-md transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary:
      'bg-[var(--accent-primary)] text-slate-950 hover:brightness-110 font-semibold',
    secondary:
      'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]',
    ghost:
      'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]',
    danger:
      'bg-[var(--status-critical)]/15 text-[var(--status-critical)] border border-[var(--status-critical)]/40 hover:bg-[var(--status-critical)]/25',
  };

  const sizes = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-3.5 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = '', padding = 'p-5' }) {
  return (
    <div
      className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    Critical: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35',
    High: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35',
    Medium: 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/35',
    Low: 'bg-[#94A3B8]/15 text-[var(--text-secondary)] border-[var(--border-subtle)]',
    Open: 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/35',
    'In Progress': 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35',
    Fixed: 'bg-[#14B8A6]/15 text-[#14B8A6] border-[#14B8A6]/35',
    Verified: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/35',
    Closed: 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    Info: 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/35',
    success: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/35',
    accent: 'bg-[#14B8A6]/15 text-[#14B8A6] border-[#14B8A6]/35',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border ${
        tones[tone] || tones.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function Input({ label, error, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && (
        <span className="block text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </span>
      )}
      <input
        className={`w-full px-3 py-2 text-sm rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent-primary)] focus:outline-none ${className}`}
        {...props}
      />
      {error && <span className="block text-xs text-[var(--status-critical)]">{error}</span>}
    </label>
  );
}

export function Select({ label, children, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && (
        <span className="block text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </span>
      )}
      <select
        className={`w-full px-3 py-2 text-sm rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Textarea({ label, mono = false, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && (
        <span className="block text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </span>
      )}
      <textarea
        className={`w-full px-3 py-2 text-sm rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent-primary)] focus:outline-none ${
          mono ? 'font-mono text-xs leading-relaxed' : ''
        } ${className}`}
        {...props}
      />
    </label>
  );
}

export function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Button type="button" variant="secondary" size="sm" onClick={handleCopy}>
      {copied ? <Check className="w-3.5 h-3.5 text-[var(--status-success)]" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </Button>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 border border-dashed border-[var(--border-subtle)] rounded-lg bg-[var(--bg-secondary)]/40">
      {Icon && (
        <div className="w-10 h-10 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center mb-3">
          <Icon className="w-5 h-5 text-[var(--accent-primary)]" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="text-xs text-[var(--text-secondary)] max-w-md mt-1 mb-4">{description}</p>
      {action}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-md bg-[#EF4444]/10 border border-[#EF4444]/35 text-sm text-[#EF4444]">
      <div className="flex items-center gap-2.5">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-[var(--border-subtle)]">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">{title}</h1>
        {subtitle && <p className="text-sm text-[var(--text-secondary)] mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function Skeleton({ className = 'h-20 w-full' }) {
  return <div className={`animate-pulse rounded-md bg-[var(--bg-surface)] ${className}`} />;
}
