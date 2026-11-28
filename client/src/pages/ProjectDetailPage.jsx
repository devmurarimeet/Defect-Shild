import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Bug, Sparkles } from 'lucide-react';
import api from '../services/api';
import { PageHeader, Card, Badge, Button, Skeleton, ErrorBanner, EmptyState } from '../components/common/UI';

export default function ProjectDetailPage() {
  const { id } = useParams();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['project', id],
    queryFn: async () => (await api.get(`/projects/${id}`)).data.data,
  });

  if (isLoading) return <Skeleton className="h-64" />;
  if (error) return <ErrorBanner message={error.message} onRetry={refetch} />;

  const { project, bugs, analytics } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
        <Link to="/app/projects" className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Projects
        </Link>
      </div>

      <PageHeader
        title={project.name}
        subtitle={project.description || `${project.language} project`}
        actions={
          <Link to="/app/analyzer">
            <Button>
              <Sparkles className="w-4 h-4" />
              <span>Analyze Error</span>
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card padding="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Language</p>
          <p className="text-lg font-bold mt-1">{project.language}</p>
        </Card>
        <Card padding="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Total Associated Bugs</p>
          <p className="text-lg font-bold font-mono mt-1">{analytics.totalBugs}</p>
        </Card>
        <Card padding="p-4">
          <p className="text-xs text-[var(--text-secondary)]">Status</p>
          <p className="text-lg font-bold capitalize mt-1">{project.status}</p>
        </Card>
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Associated Bugs</h2>
          <Link to="/app/bugs" className="text-xs text-[var(--accent-primary)] hover:underline">
            Manage all bugs
          </Link>
        </div>

        {bugs.length === 0 ? (
          <EmptyState
            icon={Bug}
            title="No bugs logged for this project"
            description="Create a bug report or run the AI Bug Analyzer to log defects here."
          />
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {bugs.map((b) => (
              <Link
                key={b._id}
                to={`/app/bugs/${b._id}`}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[var(--bg-secondary)]/40 px-2 rounded"
              >
                <div>
                  <p className="text-sm font-medium">{b.title}</p>
                  <p className="text-xs text-[var(--text-secondary)] font-mono truncate max-w-xl">
                    {b.errorMessage || b.description || 'No error message'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge tone={b.severity}>{b.severity}</Badge>
                  <Badge tone={b.status}>{b.status}</Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
