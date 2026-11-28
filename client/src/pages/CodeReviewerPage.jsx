import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileSearch } from 'lucide-react';
import api from '../services/api';
import { PageHeader, Card, Button, Badge, Select, Textarea, ErrorBanner } from '../components/common/UI';

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C#', 'PHP'];

export default function CodeReviewerPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ projectId: '', language: 'JavaScript', code: '' });
  const [review, setReview] = useState(null);
  const [error, setError] = useState('');

  const { data: projects = [] } = useQuery({
    queryKey: ['projects-dropdown'],
    queryFn: async () => (await api.get('/projects', { params: { limit: 100 } })).data.data,
  });

  const reviewMutation = useMutation({
    mutationFn: (payload) => api.post('/ai/review', { ...payload, projectId: payload.projectId || null }),
    onSuccess: (res) => {
      setError('');
      setReview(res.data.data.result);
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
    onError: (err) => setError(err.message),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Code Reviewer"
        subtitle="Inspect code quality, readability, maintainability, performance, and security weaknesses."
      />

      <ErrorBanner message={error} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              reviewMutation.mutate(form);
            }}
            className="space-y-4"
          >
            <Select
              label="Project (Optional)"
              value={form.projectId}
              onChange={(e) => setForm({ ...form, projectId: e.target.value })}
            >
              <option value="">Unassigned</option>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </Select>
            <Select
              label="Language"
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
            >
              {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
            </Select>
            <Textarea
              label="Code to Review"
              required
              mono
              rows={12}
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="Paste a module, controller, or function..."
            />
            <Button type="submit" className="w-full" disabled={reviewMutation.isPending}>
              <FileSearch className="w-4 h-4" />
              <span>{reviewMutation.isPending ? 'Reviewing Code...' : 'Run Code Review'}</span>
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          {!review ? (
            <Card className="h-full flex flex-col items-center justify-center text-center py-16">
              <FileSearch className="w-8 h-8 text-[var(--accent-primary)] mb-3" />
              <h2 className="text-base font-semibold">Actionable Quality & Security Findings</h2>
              <p className="text-xs text-[var(--text-secondary)] max-w-md mt-1">
                Submit source code to receive a quality score and categorized findings.
              </p>
            </Card>
          ) : (
            <Card className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                <div>
                  <h2 className="text-base font-bold">Review Summary</h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">{review.summary}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-2xl font-bold font-mono text-[var(--accent-primary)]">
                    {review.qualityScore}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">/100</span>
                </div>
              </div>

              <div className="space-y-3">
                {review.findings.length === 0 ? (
                  <p className="text-xs text-[var(--status-success)]">No major issues detected.</p>
                ) : (
                  review.findings.map((f, idx) => (
                    <div key={idx} className="p-3.5 rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{f.title}</span>
                        <div className="flex items-center gap-1.5">
                          <Badge tone="neutral">{f.category}</Badge>
                          <Badge tone={f.severity}>{f.severity}</Badge>
                        </div>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">{f.description}</p>
                      <p className="text-xs text-[var(--accent-primary)]">
                        <strong>Suggestion:</strong> {f.suggestion}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
