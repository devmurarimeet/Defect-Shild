import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Bug, Plus, Search, Trash2 } from 'lucide-react';
import api from '../services/api';
import {
  PageHeader,
  Button,
  Card,
  Badge,
  Input,
  Select,
  Textarea,
  EmptyState,
  ErrorBanner,
  Skeleton,
} from '../components/common/UI';

const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
const STATUSES = ['Open', 'In Progress', 'Fixed', 'Resolved', 'Verified', 'Closed'];

export default function BugsPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ search: '', status: '', severity: '', projectId: '', sortBy: 'createdAt' });
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    project: '',
    title: '',
    severity: 'Medium',
    status: 'Open',
    errorMessage: '',
    description: '',
    codeSnippet: '',
  });
  const [formError, setFormError] = useState('');

  const { data: projectsData } = useQuery({
    queryKey: ['projects-dropdown'],
    queryFn: async () => (await api.get('/projects', { params: { limit: 100 } })).data.data,
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['bugs', filters],
    queryFn: async () => (await api.get('/bugs', { params: { ...filters, limit: 50 } })).data,
  });

  const createMutation = useMutation({
    mutationFn: (payload) => api.post('/bugs', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bugs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
      setModalOpen(false);
      setForm({ project: '', title: '', severity: 'Medium', status: 'Open', errorMessage: '', description: '', codeSnippet: '' });
    },
    onError: (err) => setFormError(err.message),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/bugs/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bugs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/bugs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bugs'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
    },
  });

  const projects = projectsData || [];
  const bugs = data?.data || [];

  const handleOpenCreate = () => {
    setFormError('');
    setForm((prev) => ({ ...prev, project: projects[0]?._id || '' }));
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bug Management"
        subtitle="Track, prioritize, and verify defects across all your projects."
        actions={
          <Button onClick={handleOpenCreate} disabled={projects.length === 0}>
            <Plus className="w-4 h-4" />
            <span>Log Bug</span>
          </Button>
        }
      />

      {/* Filter bar */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-2.5" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search title or error..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <Select value={filters.projectId} onChange={(e) => setFilters({ ...filters, projectId: e.target.value })}>
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>{p.name}</option>
            ))}
          </Select>
          <Select value={filters.severity} onChange={(e) => setFilters({ ...filters, severity: e.target.value })}>
            <option value="">All Severities</option>
            {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All Statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Select value={filters.sortBy} onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}>
            <option value="createdAt">Sort: Newest</option>
            <option value="severity">Sort: Severity</option>
          </Select>
        </div>
      </Card>

      {error && <ErrorBanner message={error.message} onRetry={refetch} />}

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : bugs.length === 0 ? (
        <EmptyState
          icon={Bug}
          title="No bugs match your filters"
          description={projects.length === 0 ? 'Create a project first before logging bugs.' : 'Log a new defect or adjust your search filters.'}
        />
      ) : (
        <Card padding="p-0" className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-xs text-[var(--text-secondary)]">
                <th className="py-3 px-4 font-semibold">Defect</th>
                <th className="py-3 px-4 font-semibold">Project</th>
                <th className="py-3 px-4 font-semibold">Severity</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Created</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {bugs.map((b) => (
                <tr key={b._id} className="hover:bg-[var(--bg-secondary)]/40">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {b.bugCode && (
                        <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[var(--bg-secondary)] text-[#7138E8]">
                          {b.bugCode}
                        </span>
                      )}
                      <Link to={`/app/bugs/${b._id}`} className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)]">
                        {b.title}
                      </Link>
                    </div>
                    <p className="text-xs font-mono text-[var(--text-secondary)] truncate max-w-md mt-0.5">
                      {b.category ? `${b.category}${b.assignedTo ? ` · ${b.assignedTo}` : ''}` : b.errorMessage}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                    {b.project?.name || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <Badge tone={b.severity}>{b.severity}</Badge>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={b.status}
                      onChange={(e) => updateStatusMutation.mutate({ id: b._id, status: e.target.value })}
                      className="text-xs px-2 py-1 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-xs font-mono text-[var(--text-secondary)]">
                    {new Date(b.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete bug "${b.title}"?`)) deleteMutation.mutate(b._id);
                      }}
                      aria-label="Delete bug"
                      className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--status-critical)] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <Card className="w-full max-w-lg space-y-4 max-h-[90vh] overflow-y-auto" padding="p-6">
            <h2 className="text-lg font-bold">Log New Defect</h2>
            <ErrorBanner message={formError} />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setFormError('');
                createMutation.mutate(form);
              }}
              className="space-y-4"
            >
              <Select
                label="Project"
                required
                value={form.project}
                onChange={(e) => setForm({ ...form, project: e.target.value })}
              >
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>{p.name} ({p.language})</option>
                ))}
              </Select>
              <Input
                label="Bug Title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Webhook crashes on null customer payload"
              />
              <div className="grid grid-cols-2 gap-3">
                <Select
                  label="Severity"
                  value={form.severity}
                  onChange={(e) => setForm({ ...form, severity: e.target.value })}
                >
                  {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
                <Select
                  label="Status"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
              </div>
              <Input
                label="Error Message"
                value={form.errorMessage}
                onChange={(e) => setForm({ ...form, errorMessage: e.target.value })}
                placeholder="TypeError: Cannot read properties of undefined"
              />
              <Textarea
                label="Description"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <Textarea
                label="Code Snippet (Optional)"
                mono
                rows={4}
                value={form.codeSnippet}
                onChange={(e) => setForm({ ...form, codeSnippet: e.target.value })}
              />
              <div className="flex justify-end gap-2.5 pt-2">
                <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Saving...' : 'Create Bug'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
