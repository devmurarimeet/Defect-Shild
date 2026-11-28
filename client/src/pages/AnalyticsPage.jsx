import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../services/api';
import { PageHeader, Card, Skeleton, ErrorBanner } from '../components/common/UI';

const COLORS = ['#14B8A6', '#22D3EE', '#3B82F6', '#F59E0B', '#EF4444', '#22C55E'];

export default function AnalyticsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['analytics-detailed'],
    queryFn: async () => (await api.get('/analytics/detailed')).data.data,
  });

  if (isLoading) return <Skeleton className="h-96" />;
  if (error) return <ErrorBanner message={error.message} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Defect Analytics"
        subtitle="Real-time aggregations across your stored projects, bug lifecycles, and AI error classifications."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h2 className="text-sm font-semibold">Language Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.languageDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="language" stroke="var(--text-secondary)" fontSize={11} />
                <YAxis allowDecimals={false} stroke="var(--text-secondary)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#14B8A6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-sm font-semibold">Bug Status Breakdown</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.statusBreakdown}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label={({ status, count }) => `${status}: ${count}`}
                >
                  {data.statusBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-sm font-semibold">Most Common AI Error Categories</h2>
          <div className="space-y-2">
            {data.commonErrorTypes.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No AI analyses recorded yet.</p>
            ) : (
              data.commonErrorTypes.map((e) => (
                <div key={e.category} className="flex items-center justify-between text-xs py-1.5 border-b border-[var(--border-subtle)]">
                  <span>{e.category}</span>
                  <span className="font-mono font-semibold text-[var(--accent-primary)]">{e.count}</span>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-sm font-semibold">Project-Wise Defect Statistics</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  <th className="py-2">Project</th>
                  <th className="py-2">Total</th>
                  <th className="py-2">Resolved</th>
                  <th className="py-2">Critical</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
                {data.projectStats.map((ps) => (
                  <tr key={ps.projectId}>
                    <td className="py-2 font-sans font-medium">{ps.projectName}</td>
                    <td className="py-2">{ps.total}</td>
                    <td className="py-2 text-[var(--status-success)]">{ps.resolved}</td>
                    <td className="py-2 text-[var(--status-critical)]">{ps.critical}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
