import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Image as ImageIcon, Upload } from 'lucide-react';
import api from '../services/api';
import { PageHeader, Card, Button, Badge, Textarea, ErrorBanner } from '../components/common/UI';

export default function ScreenshotAnalyzerPage() {
  const queryClient = useQueryClient();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [notes, setNotes] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');

  const uploadMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      fd.append('screenshot', file);
      if (notes) fd.append('notes', notes);
      return api.post('/ai/screenshot', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: (res) => {
      setError('');
      setAnalysis(res.data.data);
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
    onError: (err) => setError(err.message),
  });

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setError('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Screenshot Error Analyzer"
        subtitle="Upload terminal, IDE, or browser DevTools screenshots (PNG, JPG, WEBP up to 5 MB) for Gemini Vision analysis."
      />

      <ErrorBanner message={error} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-[var(--border-subtle)] hover:border-[var(--accent-primary)] rounded-lg p-6 cursor-pointer bg-[var(--bg-primary)] transition-colors">
            <Upload className="w-6 h-6 text-[var(--accent-primary)] mb-2" />
            <span className="text-sm font-medium">{file ? file.name : 'Select error screenshot'}</span>
            <span className="text-xs text-[var(--text-secondary)] mt-1">PNG, JPEG, WEBP · Max 5 MB</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleFileChange} />
          </label>

          {preview && (
            <img src={preview} alt="Screenshot preview" className="rounded-md border border-[var(--border-subtle)] max-h-56 w-full object-contain bg-black" />
          )}

          <Textarea
            label="Additional Context (Optional)"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What action triggered this error?"
          />

          <Button
            type="button"
            className="w-full"
            disabled={!file || uploadMutation.isPending}
            onClick={() => uploadMutation.mutate()}
          >
            <ImageIcon className="w-4 h-4" />
            <span>{uploadMutation.isPending ? 'Extracting & Analyzing...' : 'Analyze Screenshot'}</span>
          </Button>
        </Card>

        <div className="lg:col-span-7">
          {!analysis?.result ? (
            <Card className="h-full flex flex-col items-center justify-center text-center py-16">
              <ImageIcon className="w-8 h-8 text-[var(--accent-primary)] mb-3" />
              <h2 className="text-base font-semibold">Vision-Powered Error Extraction</h2>
              <p className="text-xs text-[var(--text-secondary)] max-w-md mt-1">
                Upload a screenshot to extract the error text, detect the runtime environment, and get a step-by-step fix.
              </p>
            </Card>
          ) : (
            <Card className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                <Badge tone="accent">{analysis.result.detectedEnvironment}</Badge>
                <Badge tone={analysis.result.severity}>{analysis.result.severity}</Badge>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase text-[var(--text-secondary)]">Extracted Error</h3>
                <pre className="mt-1 p-3 rounded bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--status-critical)] whitespace-pre-wrap">
                  {analysis.result.extractedError}
                </pre>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase text-[var(--text-secondary)]">Root Cause</h3>
                <p className="mt-1 text-sm">{analysis.result.rootCause}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase text-[var(--text-secondary)]">Explanation</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">{analysis.result.explanation}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase text-[var(--text-secondary)]">Suggested Solution</h3>
                <p className="mt-1 text-xs leading-relaxed">{analysis.result.suggestedSolution}</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
