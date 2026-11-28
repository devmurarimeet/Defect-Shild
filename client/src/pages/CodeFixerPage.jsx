import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Wrench, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { PageHeader, Card, Button, Badge, Select, Textarea, ErrorBanner } from '../components/common/UI';
import { CodeDiffViewer } from '../components/common/CodeDiffViewer';

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C#', 'PHP'];

export default function CodeFixerPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ projectId: '', language: 'JavaScript', code: '', errorContext: '' });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const { data: projects = [] } = useQuery({
    queryKey: ['projects-dropdown'],
    queryFn: async () => (await api.get('/projects', { params: { limit: 100 } })).data.data,
  });

  const fixMutation = useMutation({
    mutationFn: (payload) => api.post('/ai/fix', { ...payload, projectId: payload.projectId || null }),
    onSuccess: (res) => {
      setError('');
      setData(res.data.data);
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
    onError: (err) => setError(err.message),
  });

  const approveMutation = useMutation({
    mutationFn: (id) => api.patch(`/ai/fix/${id}/approve`),
    onSuccess: (res) => setData((prev) => ({ ...prev, submission: res.data.data })),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Code Fixer"
        subtitle="Generate safe, explained code fixes with side-by-side comparison. Original code is never overwritten automatically."
      />

      <ErrorBanner message={error} />

      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fixMutation.mutate(form);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          </div>

          <Textarea
            label="Error Context (Optional)"
            rows={2}
            value={form.errorContext}
            onChange={(e) => setForm({ ...form, errorContext: e.target.value })}
            placeholder="Describe the bug, failing test, or unexpected behavior..."
          />

          <Textarea
            label="Source Code"
            required
            mono
            rows={8}
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="Paste the code snippet you want fixed..."
          />

          <Button type="submit" disabled={fixMutation.isPending}>
            <Wrench className="w-4 h-4" />
            <span>{fixMutation.isPending ? 'Generating Fix...' : 'Generate Code Fix'}</span>
          </Button>
        </form>
      </Card>

      {data?.result && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold">Suggested Fix</h2>
              <Badge tone="accent">{data.result.detectedLanguage}</Badge>
              <Badge tone="Info">{data.result.confidence}% Confidence</Badge>
            </div>
            <Button
              size="sm"
              variant={data.submission.approvedByUser ? 'secondary' : 'primary'}
              disabled={data.submission.approvedByUser || approveMutation.isPending}
              onClick={() => approveMutation.mutate(data.submission._id)}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{data.submission.approvedByUser ? 'Approved by Developer' : 'Approve & Save Fix'}</span>
            </Button>
          </div>

          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{data.result.explanation}</p>

          <CodeDiffViewer originalCode={form.code} correctedCode={data.result.correctedCode} />
        </Card>
      )}
    </div>
  );
}
