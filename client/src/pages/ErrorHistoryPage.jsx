import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { History, Bookmark, Search } from 'lucide-react';
import api from '../services/api';
import { PageHeader, Card, Badge, Select, EmptyState, ErrorBanner, Skeleton } from '../components/common/UI';

const TYPES = [
  { value: '', label: 'All Types' },
  { value: 'bug_analysis', label: 'Bug Analysis' },
  { value: 'code_fix', label: 'Code Fix' },
  { value: 'code_review', label: 'Code Review' },
  { value: 'test_generation', label: 'Test Generation' },
  { value: 'screenshot_analysis', label: 'Screenshot OCR' },
];

export default function ErrorHistoryPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ search: '', type: '', language: '', saved: '' });
  const [selected, setSelected] = useState(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['history', filters],
    queryFn: async () => (await api.get('/history', { params: { ...filters, limit: 50 } })).data,
  });

  const toggleSave = useMutation({
    mutationFn: (id) => api.patch(`/history/${id}/save`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
      if (selected?._id === res.data.data._id) setSelected(res.data.data);
    },
  });

  const items = data?.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Error History"
        subtitle="Browse, search, and revisit previous AI bug analyses, code fixes, reviews, and test suites."
      />

      <Card padding="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-2.5" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search title or category..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <Select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
            {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
          <input
            type="text"
            value={filters.language}
            onChange={(e) => setFilters({ ...filters, language: e.target.value })}
            placeholder="Filter by language (e.g. Python)"
            className="px-3 py-2 text-sm rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <Select value={filters.saved} onChange={(e) => setFilters({ ...filters, saved: e.target.value })}>
            <option value="">All Records</option>
            <option value="true">Bookmarked Only</option>
          </Select>
        </div>
      </Card>

      {error && <ErrorBanner message={error.message} onRetry={refetch} />}

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={History}
          title="No analysis history found"
          description="Run any AI debugging tool to persist your analyses here."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-2.5">
            {items.map((item) => (
              <Card
                key={item._id}
                padding="p-4"
                className={`cursor-pointer transition-colors ${
                  selected?._id === item._id ? 'border-[var(--accent-primary)]' : 'hover:border-[var(--text-secondary)]'
                }`}
              >
                <div onClick={() => setSelected(item)} className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold">{item.title}</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSave.mutate(item._id);
                      }}
                      aria-label="Toggle bookmark"
                      className={`p-1 rounded ${item.isSaved ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'}`}
                    >
                      <Bookmark className="w-4 h-4" fill={item.isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {item.isDemo && <Badge tone="orange">Demo Data</Badge>}
                    <Badge tone="accent">{item.type.replace('_', ' ')}</Badge>
                    <Badge tone="neutral">{item.language}</Badge>
                    <Badge tone={item.severity}>{item.severity}</Badge>
                    <span className="text-[var(--text-secondary)] font-mono ml-auto">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-6">
            {!selected ? (
              <Card className="text-center py-14 text-xs text-[var(--text-secondary)]">
                Select an analysis record on the left to inspect its full structured output.
              </Card>
            ) : (
              <Card className="space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                  <h2 className="text-sm font-bold">{selected.title}</h2>
                  <Badge tone={selected.severity}>{selected.severity}</Badge>
                </div>
                <pre className="p-3 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs font-mono overflow-x-auto whitespace-pre-wrap max-h-[460px]">
                  {JSON.stringify(selected.result, null, 2)}
                </pre>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
