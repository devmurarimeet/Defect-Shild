import { CopyButton } from './UI';

export function CodeDiffViewer({
  originalCode = '',
  correctedCode = '',
  originalTitle = 'Original Code',
  correctedTitle = 'Suggested Fix (Requires Review)',
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="border border-[var(--border-subtle)] rounded-lg overflow-hidden bg-[var(--bg-primary)]">
        <div className="flex items-center justify-between px-3.5 py-2 bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)]">
          <span className="text-xs font-medium text-[var(--text-secondary)]">{originalTitle}</span>
          <CopyButton text={originalCode} label="Copy" />
        </div>
        <pre className="p-3.5 text-xs font-mono text-[var(--text-secondary)] overflow-x-auto leading-relaxed whitespace-pre-wrap">
          {originalCode || '// No original code provided'}
        </pre>
      </div>

      <div className="border border-[var(--accent-primary)]/50 rounded-lg overflow-hidden bg-[var(--bg-primary)]">
        <div className="flex items-center justify-between px-3.5 py-2 bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)]">
          <span className="text-xs font-medium text-[var(--accent-primary)]">{correctedTitle}</span>
          <CopyButton text={correctedCode} label="Copy Fix" />
        </div>
        <pre className="p-3.5 text-xs font-mono text-[var(--text-primary)] overflow-x-auto leading-relaxed whitespace-pre-wrap">
          {correctedCode || '// No corrected code generated'}
        </pre>
      </div>
    </div>
  );
}
