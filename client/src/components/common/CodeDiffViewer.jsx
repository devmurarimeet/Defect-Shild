import { CopyButton } from './UI';

export function CodeDiffViewer({
  originalCode = '',
  correctedCode = '',
  originalTitle = 'Original Code',
  correctedTitle = 'Suggested Fix (Requires Review)',
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden bg-[#171A3B] text-slate-200">
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#111330] border-b border-white/10">
          <span className="text-xs font-semibold text-slate-300">{originalTitle}</span>
          <CopyButton text={originalCode} label="Copy" />
        </div>
        <pre className="p-4 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed whitespace-pre-wrap">
          {originalCode || '// No original code provided'}
        </pre>
      </div>

      <div className="border-2 border-[#7138E8]/50 rounded-xl overflow-hidden bg-[#171A3B] text-slate-100 shadow-sm">
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#1F234E] border-b border-[#7138E8]/30">
          <span className="text-xs font-semibold text-[#C4B5FD]">{correctedTitle}</span>
          <CopyButton text={correctedCode} label="Copy Fix" />
        </div>
        <pre className="p-4 text-xs font-mono text-white overflow-x-auto leading-relaxed whitespace-pre-wrap">
          {correctedCode || '// No corrected code generated'}
        </pre>
      </div>
    </div>
  );
}
