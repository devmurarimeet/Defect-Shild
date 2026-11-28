import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Bug, Bookmark, MessageSquareCode } from 'lucide-react';
import api from '../services/api';
import {
  PageHeader,
  Card,
  Button,
  Badge,
  Input,
  Select,
  Textarea,
  ErrorBanner,
} from '../components/common/UI';
import { CodeDiffViewer } from '../components/common/CodeDiffViewer';

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C#', 'PHP', 'SQL'];

export default function BugAnalyzerPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    projectId: '',
    language: 'JavaScript',
    errorTitle: '',
    errorMessage: '',
    stackTrace: '',
    sourceCode: '',
    expectedBehavior: '',
    actualBehavior: '',
  });
  const [analysisDoc, setAnalysisDoc] = useState(null);
  const [error, setError] = useState('');
  const [bugCreatedMsg, setBugCreatedMsg] = useState('');

  const { data: projects = [] } = useQuery({
    queryKey: ['projects-dropdown'],
    queryFn: async () => (await api.get('/projects', { params: { limit: 100 } })).data.data,
  });

  const analyzeMutation = useMutation({
    mutationFn: (payload) => api.post('/ai/analyze', { ...payload, projectId: payload.projectId || null }),
    onSuccess: (res) => {
      setError('');
      setBugCreatedMsg('');
      setAnalysisDoc(res.data.data);
      queryClient.invalidateQueries({ queryKey: ['history'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
    },
    onError: (err) => setError(err.message),
  });

  const createBugMutation = useMutation({
    mutationFn: () =>
      api.post('/bugs', {
        project: form.projectId || projects[0]?._id,
        title: form.errorTitle,
        errorMessage: form.errorMessage,
        stackTrace: form.stackTrace,
        codeSnippet: form.sourceCode,
        language: form.language,
        severity: analysisDoc.result.severity,
        description: `Root Cause: ${analysisDoc.result.rootCause}\n\nSuggested Solution: ${analysisDoc.result.suggestedSolution}`,
        aiAnalysis: analysisDoc._id,
      }),
    onSuccess: (res) => {
      setBugCreatedMsg(`Bug report created (${res.data.data._id})`);
      queryClient.invalidateQueries({ queryKey: ['bugs'] });
    },
    onError: (err) => setError(err.message),
  });

  const saveBookmarkMutation = useMutation({
    mutationFn: () => api.patch(`/history/${analysisDoc._id}/save`),
    onSuccess: (res) => setAnalysisDoc(res.data.data),
  });

  const result = analysisDoc?.result;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Bug Analyzer"
        subtitle="Submit error details and source code for structured Gemini root-cause analysis and remediation."
      />

      <ErrorBanner message={error} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Intake Form */}
        <Card className="lg:col-span-5 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              analyzeMutation.mutate(form);
            }}
            className="space-y-3.5"
          >
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Project (Optional)"
                value={form.projectId}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </Select>
              <Select
                label="Language"
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
              >
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </Select>
            </div>

            <Input
              label="Error Title"
              required
              value={form.errorTitle}
              onChange={(e) => setForm({ ...form, errorTitle: e.target.value })}
              placeholder="TypeError on webhook customer lookup"
            />
            <Textarea
              label="Error Message"
              required
              mono
              rows={2}
              value={form.errorMessage}
              onChange={(e) => setForm({ ...form, errorMessage: e.target.value })}
              placeholder="TypeError: Cannot read properties of undefined (reading 'id')"
            />
            <Textarea
              label="Stack Trace"
              mono
              rows={3}
              value={form.stackTrace}
              onChange={(e) => setForm({ ...form, stackTrace: e.target.value })}
              placeholder="at processWebhook (webhookController.js:42:18)"
            />
            <Textarea
              label="Source Code"
              mono
              rows={5}
              value={form.sourceCode}
              onChange={(e) => setForm({ ...form, sourceCode: e.target.value })}
              placeholder="Paste the failing function or block..."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Expected Behavior"
                value={form.expectedBehavior}
                onChange={(e) => setForm({ ...form, expectedBehavior: e.target.value })}
                placeholder="Gracefully skip guest events"
              />
              <Input
                label="Actual Behavior"
                value={form.actualBehavior}
                onChange={(e) => setForm({ ...form, actualBehavior: e.target.value })}
                placeholder="Process crashes with 500"
              />
            </div>
            <Button type="submit" className="w-full" disabled={analyzeMutation.isPending}>
              <Sparkles className="w-4 h-4" />
              <span>{analyzeMutation.isPending ? 'Analyzing with Gemini...' : 'Run Root Cause Analysis'}</span>
            </Button>
          </form>
        </Card>

        {/* Structured Result */}
        <div className="lg:col-span-7 space-y-4">
          {!result ? (
            <Card className="h-full flex flex-col items-center justify-center text-center py-16">
              <Sparkles className="w-8 h-8 text-[var(--accent-primary)] mb-3" />
              <h2 className="text-base font-semibold">Ready for Structured Diagnosis</h2>
              <p className="text-xs text-[var(--text-secondary)] max-w-md mt-1">
                Submit an error and code snippet on the left. Defect Shield will return classification, root cause, severity, diff fix, and prevention tips.
              </p>
            </Card>
          ) : (
            <Card className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                <div>
                  <p className="text-xs font-mono text-[var(--accent-secondary)]">{result.errorClassification}</p>
                  <h2 className="text-lg font-bold mt-0.5">{analysisDoc.title}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={result.severity}>{result.severity}</Badge>
                  <Badge tone="accent">{result.confidence}% Confidence</Badge>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Root Cause</h3>
                  <p className="mt-1 text-[var(--text-primary)]">{result.rootCause}</p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Technical Explanation</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">{result.explanation}</p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Suggested Solution</h3>
                  <p className="mt-1 text-xs text-[var(--text-primary)] leading-relaxed">{result.suggestedSolution}</p>
                </div>
              </div>

              <CodeDiffViewer
                originalCode={form.sourceCode || result.affectedCode}
                correctedCode={result.correctedCode}
              />

              {result.preventionRecommendations?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Prevention Recommendations
                  </h3>
                  <ul className="list-disc list-inside text-xs text-[var(--text-secondary)] space-y-1">
                    {result.preventionRecommendations.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {bugCreatedMsg && (
                <div className="p-2.5 rounded bg-[#22C55E]/15 border border-[#22C55E]/35 text-xs text-[#22C55E]">
                  {bugCreatedMsg}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => saveBookmarkMutation.mutate()}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{analysisDoc.isSaved ? 'Saved' : 'Save Analysis'}</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={projects.length === 0 || createBugMutation.isPending}
                  onClick={() => createBugMutation.mutate()}
                >
                  <Bug className="w-3.5 h-3.5" />
                  <span>{projects.length === 0 ? 'Create a Project to Log Bug' : 'Create Bug Report'}</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/app/assistant')}
                >
                  <MessageSquareCode className="w-3.5 h-3.5" />
                  <span>Ask Follow-Up</span>
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
