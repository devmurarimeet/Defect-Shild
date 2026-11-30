import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Trash2 } from 'lucide-react';
import api from '../services/api';
import { PageHeader, Card, Badge, Button, Skeleton, ErrorBanner, CopyButton } from '../components/common/UI';

const STATUSES = ['Open', 'In Progress', 'Fixed', 'Resolved', 'Verified', 'Closed'];

export default function BugDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: bug, isLoading, error, refetch } = useQuery({
    queryKey: ['bug', id],
    queryFn: async () => (await api.get(`/bugs/${id}`)).data.data,
  });

  const updateStatus = useMutation({
    mutationFn: (status) => api.patch(`/bugs/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bug', id] });
      queryClient.invalidateQueries({ queryKey: ['bugs'] });
    },
  });

  const deleteBug = useMutation({
    mutationFn: () => api.delete(`/bugs/${id}`),
    onSuccess: () => navigate('/app/bugs'),
  });

  if (isLoading) return <Skeleton className="h-64" />;
  if (error) return <ErrorBanner message={error.message} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
        <Link to="/app/bugs" className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Bugs
        </Link>
      </div>

      <PageHeader
        title={bug.title}
        subtitle={`Project: ${bug.project?.name || 'Unknown'} · ${bug.language}`}
        actions={
          <div className="flex items-center gap-2">
            <select
              value={bug.status}
              onChange={(e) => updateStatus.mutate(e.target.value)}
              className="text-sm px-3 py-2 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
            >
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <Button
              variant="danger"
              size="md"
              onClick={() => {
                if (window.confirm('Delete this bug permanently?')) deleteBug.mutate();
              }}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {bug.bugCode && <Badge tone="accent">{bug.bugCode}</Badge>}
        <Badge tone={bug.severity}>{bug.severity}</Badge>
        <Badge tone={bug.status}>{bug.status}</Badge>
        {bug.category && <Badge tone="neutral">{bug.category}</Badge>}
        {bug.assignedTo && (
          <span className="text-xs text-[var(--text-secondary)]">Assigned: <strong>{bug.assignedTo}</strong></span>
        )}
        <span className="text-xs font-mono text-[var(--text-secondary)]">
          Logged {new Date(bug.createdAt).toLocaleString()}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-3">
          <h2 className="text-sm font-semibold">Defect Details</h2>
          <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">
            {bug.description || 'No description provided.'}
          </p>
          {bug.errorMessage && (
            <div className="p-3 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
              <p className="text-[11px] text-[var(--text-secondary)] uppercase mb-1">Error Message</p>
              <p className="text-xs font-mono text-[var(--status-critical)] break-words">{bug.errorMessage}</p>
            </div>
          )}
          {bug.stackTrace && (
            <div className="p-3 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
              <p className="text-[11px] text-[var(--text-secondary)] uppercase mb-1">Stack Trace</p>
              <pre className="text-xs font-mono text-[var(--text-secondary)] overflow-x-auto whitespace-pre-wrap">
                {bug.stackTrace}
              </pre>
            </div>
          )}
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Code Snippet</h2>
            {bug.codeSnippet && <CopyButton text={bug.codeSnippet} />}
          </div>
          <pre className="p-3 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)] overflow-x-auto whitespace-pre-wrap">
            {bug.codeSnippet || '// No code snippet attached'}
          </pre>
        </Card>
      </div>

      {bug.aiAnalysis?.result && (
        <Card className="space-y-3 border-[var(--accent-primary)]/40">
          <h2 className="text-sm font-semibold text-[var(--accent-primary)]">Linked AI Root Cause Analysis</h2>
          <p className="text-sm text-[var(--text-primary)]">{bug.aiAnalysis.result.rootCause}</p>
          <p className="text-xs text-[var(--text-secondary)]">{bug.aiAnalysis.result.suggestedSolution}</p>
        </Card>
      )}
    </div>
  );
}
