import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import {
  FolderGit2,
  Bug,
  CheckCircle2,
  AlertOctagon,
  Sparkles,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import api from '../services/api';
import { Card, PageHeader, Button, Badge, Skeleton, ErrorBanner, EmptyState } from '../components/common/UI';

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: async () => (await api.get('/analytics/overview')).data.data,
  });

  const loadDemoMutation = useMutation({
    mutationFn: () => api.post('/projects/seed-demo'),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Developer Dashboard" subtitle="Loading workspace telemetry..." />
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorBanner message={error.message} onRetry={refetch} />;
  }

  const { kpis, severityDistribution, weeklyTrends, recentActivity, recentProjects } = data;

  const metricCards = [
    { label: 'Total Projects', value: kpis.totalProjects, icon: FolderGit2, tone: 'text-[#7138E8]' },
    { label: 'Open Bugs', value: kpis.openBugs, icon: Clock, tone: 'text-[#9B6DFF]' },
    { label: 'Resolved Bugs', value: kpis.resolvedBugs, icon: CheckCircle2, tone: 'text-[#16A34A]' },
    { label: 'Critical Issues', value: kpis.criticalDefects, icon: AlertOctagon, tone: 'text-[#EF4444]' },
    { label: 'Test Coverage', value: `${kpis.testPassRate || 0}%`, icon: Sparkles, tone: 'text-[#7138E8]' },
    { label: 'Code Quality', value: `${kpis.avgCodeQuality || 0}/100`, icon: Bug, tone: 'text-[#FF851B]' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Developer Dashboard"
        subtitle="Real-time defect metrics, project health, and AI debugging activity."
        actions={
          <div className="flex items-center gap-2.5">
            {kpis.totalProjects === 0 && (
              <Button
                variant="secondary"
                disabled={loadDemoMutation.isPending}
                onClick={() => loadDemoMutation.mutate()}
              >
                <span>{loadDemoMutation.isPending ? 'Loading Demo...' : 'Load Sample Demo Data'}</span>
              </Button>
            )}
            <Link to="/app/analyzer">
              <Button>
                <Sparkles className="w-4 h-4" />
                <span>Quick AI Analysis</span>
              </Button>
            </Link>
          </div>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {metricCards.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.label} padding="p-4" className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">{m.label}</span>
                <Icon className={`w-4 h-4 ${m.tone}`} />
              </div>
              <p className="text-2xl font-bold font-mono tabular-nums">{m.value}</p>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Weekly Defect Trends (7 Days)</h2>
            <span className="text-xs text-[var(--text-secondary)]">Reported vs Resolved</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={11} />
                <YAxis allowDecimals={false} stroke="var(--text-secondary)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="reported" stroke="#FF851B" fill="#FF851B" fillOpacity={0.16} name="Reported" />
                <Area type="monotone" dataKey="resolved" stroke="#7138E8" fill="#7138E8" fillOpacity={0.18} name="Resolved" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Bug Severity Distribution</h2>
            <span className="text-xs text-[var(--text-secondary)]">{kpis.totalBugs} total defects</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="severity" stroke="var(--text-secondary)" fontSize={11} />
                <YAxis allowDecimals={false} stroke="var(--text-secondary)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#7138E8" radius={[6, 6, 0, 0]} name="Bugs" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Projects & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent Projects</h2>
            <Link to="/app/projects" className="text-xs text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentProjects.length === 0 ? (
            <EmptyState
              icon={FolderGit2}
              title="No projects yet"
              description="Create your first project to organize bugs and AI analyses."
              action={
                <Link to="/app/projects">
                  <Button size="sm">Create Project</Button>
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {recentProjects.map((p) => (
                <Link
                  key={p._id}
                  to={`/app/projects/${p._id}`}
                  className="py-3 flex items-center justify-between hover:bg-[var(--bg-secondary)]/40 px-2 rounded transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{p.name}</p>
                    <p className="text-xs text-[var(--text-secondary)] truncate max-w-xs">{p.description || 'No description'}</p>
                  </div>
                  <Badge tone="accent">{p.language}</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent Activity</h2>
            <Link to="/app/history" className="text-xs text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1">
              Error History <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentActivity.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No activity recorded"
              description="Run an AI Bug Analysis or log a defect to see activity here."
            />
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {recentActivity.map((act) => (
                <div key={act._id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                  <span className="text-[var(--text-primary)]">{act.summary}</span>
                  <span className="text-[var(--text-secondary)] shrink-0 font-mono">
                    {new Date(act.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
