import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquareCode, Plus, Send, Trash2 } from 'lucide-react';
import api from '../services/api';
import { PageHeader, Card, Button, Select, Input, ErrorBanner } from '../components/common/UI';

export default function DevAssistantPage() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { data: projects = [] } = useQuery({
    queryKey: ['projects-dropdown'],
    queryFn: async () => (await api.get('/projects', { params: { limit: 100 } })).data.data,
  });

  const { data: conversations = [] } = useQuery({
    queryKey: ['chat-conversations'],
    queryFn: async () => (await api.get('/ai/chat/conversations')).data.data,
  });

  const activeId = selectedId || conversations[0]?._id || null;

  const { data: thread } = useQuery({
    queryKey: ['chat-messages', activeId],
    enabled: Boolean(activeId),
    queryFn: async () => (await api.get(`/ai/chat/conversations/${activeId}/messages`)).data.data,
  });

  const createConv = useMutation({
    mutationFn: () =>
      api.post('/ai/chat/conversations', {
        title: newTitle || 'Debugging Session',
        projectId: projectId || null,
      }),
    onSuccess: (res) => {
      setNewTitle('');
      setSelectedId(res.data.data._id);
      queryClient.invalidateQueries({ queryKey: ['chat-conversations'] });
    },
    onError: (err) => setError(err.message),
  });

  const sendMsg = useMutation({
    mutationFn: () => api.post(`/ai/chat/conversations/${activeId}/messages`, { content: message }),
    onSuccess: () => {
      setMessage('');
      setError('');
      queryClient.invalidateQueries({ queryKey: ['chat-messages', activeId] });
      queryClient.invalidateQueries({ queryKey: ['chat-conversations'] });
    },
    onError: (err) => setError(err.message),
  });

  const deleteConv = useMutation({
    mutationFn: (id) => api.delete(`/ai/chat/conversations/${id}`),
    onSuccess: () => {
      setSelectedId(null);
      queryClient.invalidateQueries({ queryKey: ['chat-conversations'] });
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Developer Assistant"
        subtitle="Context-aware debugging partner scoped to your projects and software engineering questions."
      />

      <ErrorBanner message={error} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <Card className="lg:col-span-4 space-y-4">
          <div className="space-y-2.5 pb-3 border-b border-[var(--border-subtle)]">
            <Input
              label="New Session Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Auth middleware race condition"
            />
            <Select
              label="Bind Project Context"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              <option value="">General Debugging</option>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.language})</option>)}
            </Select>
            <Button type="button" size="sm" className="w-full" onClick={() => createConv.mutate()}>
              <Plus className="w-3.5 h-3.5" />
              <span>Start Session</span>
            </Button>
          </div>

          <div className="space-y-1.5 max-h-96 overflow-y-auto">
            {conversations.map((c) => (
              <div
                key={c._id}
                onClick={() => setSelectedId(c._id)}
                className={`p-2.5 rounded-md border text-xs flex items-center justify-between gap-2 cursor-pointer ${
                  activeId === c._id
                    ? 'bg-[var(--accent-primary)]/15 border-[var(--accent-primary)]/40 text-[var(--text-primary)]'
                    : 'bg-[var(--bg-primary)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-medium truncate">{c.title}</p>
                  {c.project && <p className="text-[11px] opacity-75">{c.project.name}</p>}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteConv.mutate(c._id);
                  }}
                  aria-label="Delete conversation"
                  className="p-1 hover:text-[var(--status-critical)]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* Chat Thread */}
        <Card className="lg:col-span-8 flex flex-col h-[560px]">
          {!activeId ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <MessageSquareCode className="w-8 h-8 text-[var(--accent-primary)] mb-2" />
              <p className="text-sm font-semibold">Start a Debugging Session</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">Create a session on the left to ask coding or debugging questions.</p>
            </div>
          ) : (
            <>
              <div className="pb-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold">{thread?.conversation?.title}</h2>
                  {thread?.conversation?.project && (
                    <p className="text-xs text-[var(--accent-primary)]">
                      Context: {thread.conversation.project.name} ({thread.conversation.project.language})
                    </p>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {(thread?.messages || []).map((m) => (
                  <div
                    key={m._id}
                    className={`p-3 rounded-lg text-xs leading-relaxed whitespace-pre-wrap max-w-[85%] ${
                      m.role === 'user'
                        ? 'ml-auto bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/30 text-[var(--text-primary)]'
                        : 'mr-auto bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    <p className="text-[10px] uppercase font-mono text-[var(--text-secondary)] mb-1">
                      {m.role === 'user' ? 'You' : 'Defect Shield AI'}
                    </p>
                    {m.content}
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (message.trim()) sendMsg.mutate();
                }}
                className="pt-3 border-t border-[var(--border-subtle)] flex gap-2"
              >
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about an error, stack trace, or architectural fix..."
                  className="flex-1 px-3 py-2 text-sm rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <Button type="submit" disabled={sendMsg.isPending || !message.trim()}>
                  <Send className="w-4 h-4" />
                  <span>{sendMsg.isPending ? 'Thinking...' : 'Send'}</span>
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
