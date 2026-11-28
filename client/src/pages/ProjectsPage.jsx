import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FolderGit2, Plus, Trash2, Edit3, Search, ExternalLink } from 'lucide-react';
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

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C#', 'PHP', 'Ruby'];

export default function ProjectsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', language: 'JavaScript', description: '', repositoryUrl: '' });
  const [formError, setFormError] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['projects', search],
    queryFn: async () => (await api.get('/projects', { params: { search, limit: 50 } })).data,
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? api.patch(`/projects/${editing._id}`, payload) : api.post('/projects', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
      setModalOpen(false);
      setEditing(null);
      setForm({ name: '', language: 'JavaScript', description: '', repositoryUrl: '' });
    },
    onError: (err) => setFormError(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
    },
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', language: 'JavaScript', description: '', repositoryUrl: '' });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (project) => {
    setEditing(project);
    setForm({
      name: project.name,
      language: project.language,
      description: project.description || '',
      repositoryUrl: project.repositoryUrl || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    saveMutation.mutate(form);
  };

  const projects = data?.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        subtitle="Organize your repositories, track defect counts, and scope AI debugging sessions."
        actions={
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </Button>
        }
      />

      <div className="flex items-center gap-3 max-w-md">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>
      </div>

      {error && <ErrorBanner message={error.message} onRetry={refetch} />}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="No projects found"
          description="Create a project to start tracking bugs and linking AI root-cause analyses."
          action={<Button onClick={openCreate}>Create Project</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((p) => (
            <Card key={p._id} className="flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/app/projects/${p._id}`}
                    className="text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] inline-flex items-center gap-1.5"
                  >
                    <span>{p.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                  </Link>
                  <Badge tone="accent">{p.language}</Badge>
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                  {p.description || 'No project description provided.'}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 font-mono">
                  <span>{p.stats?.totalBugs || 0} bugs</span>
                  <span className="text-[var(--status-warning)]">{p.stats?.openBugs || 0} open</span>
                  {p.stats?.criticalBugs > 0 && (
                    <span className="text-[var(--status-critical)]">{p.stats.criticalBugs} critical</span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label="Edit project"
                    className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete "${p.name}" and its bugs?`)) {
                        deleteMutation.mutate(p._id);
                      }
                    }}
                    aria-label="Delete project"
                    className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--status-critical)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <Card className="w-full max-w-lg space-y-4" padding="p-6">
            <h2 className="text-lg font-bold">{editing ? 'Edit Project' : 'Create New Project'}</h2>
            <ErrorBanner message={formError} />
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Project Name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Checkout Billing API"
              />
              <Select
                label="Primary Programming Language"
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </Select>
              <Input
                label="Repository URL (Optional)"
                value={form.repositoryUrl}
                onChange={(e) => setForm({ ...form, repositoryUrl: e.target.value })}
                placeholder="https://github.com/org/repo"
              />
              <Textarea
                label="Description"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief summary of the application or service..."
              />
              <div className="flex justify-end gap-2.5 pt-2">
                <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? 'Saving...' : editing ? 'Save Changes' : 'Create Project'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
