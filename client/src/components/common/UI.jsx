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
    'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]';

  const variants = {
    primary:
      'bg-[#7138E8] text-white hover:bg-[#5E28D1] shadow-sm shadow-[#7138E8]/25',
    orange:
      'bg-[#FF851B] text-white hover:bg-[#E8740E] shadow-sm shadow-[#FF851B]/25',
    secondary:
      'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[#7138E8] hover:bg-[var(--bg-secondary)]/50',
    ghost:
      'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]',
    danger:
      'bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444]/20',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-sm',
  };

  return (
    <button
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = '', padding = 'p-5', interactive = false }) {
  return (
    <div
      className={`aurora-card ${interactive ? 'aurora-card-interactive' : ''} ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    Critical: 'bg-[#EF4444]/10 text-[#DC2626] border-[#EF4444]/30',
    High: 'bg-[#FF851B]/12 text-[#D96B08] border-[#FF851B]/35',
    Medium: 'bg-[#7138E8]/10 text-[#7138E8] border-[#7138E8]/30',
    Low: 'bg-[#64748B]/10 text-[var(--text-secondary)] border-[var(--border-subtle)]',
    Open: 'bg-[#7138E8]/10 text-[#7138E8] border-[#7138E8]/30',
    'In Progress': 'bg-[#F59E0B]/12 text-[#D97706] border-[#F59E0B]/35',
    Fixed: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30',
    Verified: 'bg-[#16A34A]/15 text-[#15803D] border-[#16A34A]/35',
    Closed: 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    Info: 'bg-[#9B6DFF]/12 text-[#7138E8] border-[#9B6DFF]/35',
    success: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30',
    accent: 'bg-[#F3F0FF] text-[#7138E8] border-[#9B6DFF]/30',
    orange: 'bg-[#FF851B]/12 text-[#D96B08] border-[#FF851B]/35',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-md border ${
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
        <span className="block text-xs font-semibold text-[var(--text-primary)]">
          {label}
        </span>
      )}
      <input
        className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[#7138E8] focus:ring-2 focus:ring-[#7138E8]/15 focus:outline-none transition-all ${className}`}
        {...props}
      />
      {error && <span className="block text-xs font-medium text-[#EF4444]">{error}</span>}
    </label>
  );
}

export function Select({ label, children, className = '', ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && (
        <span className="block text-xs font-semibold text-[var(--text-primary)]">
          {label}
        </span>
      )}
      <select
        className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[#7138E8] focus:ring-2 focus:ring-[#7138E8]/15 focus:outline-none transition-all ${className}`}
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
        <span className="block text-xs font-semibold text-[var(--text-primary)]">
          {label}
        </span>
      )}
      <textarea
        className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[#7138E8] focus:ring-2 focus:ring-[#7138E8]/15 focus:outline-none transition-all ${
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
      {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </Button>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 border border-dashed border-[var(--border-subtle)] rounded-xl bg-[var(--bg-secondary)]/60">
      {Icon && (
        <div className="w-11 h-11 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm flex items-center justify-center mb-3">
          <Icon className="w-5 h-5 text-[#7138E8]" />
        </div>
      )}
      <h3 className="text-sm font-bold text-[var(--text-primary)]">{title}</h3>
      <p className="text-xs text-[var(--text-secondary)] max-w-md mt-1 mb-4">{description}</p>
      {action}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-sm text-[#DC2626] font-medium">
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
        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">{title}</h1>
        {subtitle && <p className="text-sm text-[var(--text-secondary)] mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function Skeleton({ className = 'h-20 w-full' }) {
  return <div className={`animate-pulse rounded-xl bg-[var(--bg-secondary)] ${className}`} />;
}
