import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FlaskConical } from 'lucide-react';
import api from '../services/api';
import { PageHeader, Card, Button, Badge, Input, Select, Textarea, CopyButton, ErrorBanner } from '../components/common/UI';

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'C#'];

export default function TestGeneratorPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ projectId: '', language: 'JavaScript', framework: 'Vitest', code: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const { data: projects = [] } = useQuery({
    queryKey: ['projects-dropdown'],
    queryFn: async () => (await api.get('/projects', { params: { limit: 100 } })).data.data,
  });

  const genMutation = useMutation({
    mutationFn: (payload) => api.post('/ai/test-cases', { ...payload, projectId: payload.projectId || null }),
    onSuccess: (res) => {
      setError('');
      setResult(res.data.data.result);
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
    onError: (err) => setError(err.message),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Test Case Generator"
        subtitle="Generate positive, negative, boundary, and edge-case tests plus runnable unit test suites."
      />

      <ErrorBanner message={error} />

      <Card>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            genMutation.mutate(form);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
            <Input
              label="Test Framework"
              value={form.framework}
              onChange={(e) => setForm({ ...form, framework: e.target.value })}
              placeholder="Vitest, Jest, PyTest..."
            />
          </div>

          <Textarea
            label="Source Code Under Test"
            required
            mono
            rows={8}
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="Paste functions, validators, or API handlers..."
          />

          <Button type="submit" disabled={genMutation.isPending}>
            <FlaskConical className="w-4 h-4" />
            <span>{genMutation.isPending ? 'Generating Tests...' : 'Generate Test Suite'}</span>
          </Button>
        </form>
      </Card>

      {result && (
        <div className="space-y-5">
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Generated Unit Test File ({form.framework})</h2>
              <CopyButton text={result.unitTestSuiteCode} label="Copy Suite" />
            </div>
            <pre className="p-3.5 rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs font-mono overflow-x-auto whitespace-pre-wrap">
              {result.unitTestSuiteCode}
            </pre>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.cases.map((tc, i) => (
              <Card key={i} padding="p-4" className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">{tc.title}</h3>
                  <Badge tone="accent">{tc.category}</Badge>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{tc.description}</p>
                <div className="text-xs font-mono space-y-1 pt-1">
                  <p><span className="text-[var(--text-secondary)]">Input:</span> {tc.input}</p>
                  <p><span className="text-[var(--text-secondary)]">Expected:</span> {tc.expectedOutput}</p>
                </div>
                <pre className="p-2.5 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[11px] font-mono overflow-x-auto">
                  {tc.testCode}
                </pre>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
