import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Terminal,
  GitCompare,
  FlaskConical,
  Image as ImageIcon,
  Lock,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  Sun,
  Moon,
  Sparkles,
  FileSearch,
  Activity,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { Button, Badge } from '../components/common/UI';

const features = [
  {
    icon: Sparkles,
    title: 'AI Bug Analyzer',
    desc: 'Paste stack traces, error messages, and code to receive structured root-cause analysis, severity, and confidence scores.',
  },
  {
    icon: GitCompare,
    title: 'Safe AI Code Fixer',
    desc: 'Inspect side-by-side before/after diffs with explanations. Never overwrites your source code without explicit approval.',
  },
  {
    icon: FileSearch,
    title: 'AI Code Reviewer',
    desc: 'Catch security weaknesses, performance bottlenecks, and maintainability issues before shipping to production.',
  },
  {
    icon: FlaskConical,
    title: 'Test Case Generator',
    desc: 'Generate positive, negative, boundary, and edge-case test suites ready for Vitest, Jest, or PyTest.',
  },
  {
    icon: ImageIcon,
    title: 'Screenshot Error OCR',
    desc: 'Upload terminal or browser DevTools screenshots for vision-powered error extraction and remediation.',
  },
  {
    icon: Activity,
    title: 'Defect Lifecycle & Analytics',
    desc: 'Track bugs from Open to Verified across projects with real-time resolution metrics and searchable error history.',
  },
];

const faqs = [
  {
    q: 'Does Defect Shield execute my submitted source code on its servers?',
    a: 'No. For security, Defect Shield analyzes code statically and via structured Gemini prompts. Suggested fixes are presented as side-by-side diffs for your manual verification.',
  },
  {
    q: 'Are my Gemini API keys or code snippets exposed to the browser?',
    a: 'All Gemini API calls happen strictly on the Node.js backend. Every project, bug, and analysis is scoped to your authenticated user account.',
  },
  {
    q: 'Can I use Defect Shield without a dedicated QA team?',
    a: 'Yes. Defect Shield is built specifically for independent developers, freelancers, and small teams who want structured debugging, test generation, and defect tracking in one workspace.',
  },
  {
    q: 'Is my analysis history saved?',
    a: 'Every bug analysis, code fix, review, test suite, and screenshot scan is persisted in MongoDB and searchable in Error History.',
  },
];

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 font-bold">
            <div className="w-8 h-8 rounded-md bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/40 flex items-center justify-center">
              <Shield className="w-4 h-4 text-[var(--accent-primary)]" />
            </div>
            <span className="font-display text-base tracking-tight">Defect Shield</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[var(--text-secondary)]">
            <a href="#how-it-works" className="hover:text-[var(--text-primary)]">How It Works</a>
            <a href="#features" className="hover:text-[var(--text-primary)]">Features</a>
            <a href="#security" className="hover:text-[var(--text-primary)]">Security</a>
            <a href="#faq" className="hover:text-[var(--text-primary)]">FAQ</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Start Debugging</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--accent-secondary)]">
              <span>Find the Defect. Understand the Cause. Ship with Confidence.</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight text-[var(--text-primary)]">
              Debug Smarter. Build Better. Ship with Confidence.
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              Your intelligent debugging partner for identifying defects, understanding errors, and improving code quality.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/register">
                <Button size="lg">
                  <span>Start Debugging</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="secondary" size="lg">Explore Features</Button>
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[var(--border-subtle)] text-xs">
              <div>
                <p className="font-semibold text-[var(--text-primary)]">Structured RCA</p>
                <p className="text-[var(--text-secondary)] mt-0.5">Validated JSON output</p>
              </div>
              <div>
                <p className="font-semibold text-[var(--text-primary)]">Diff-First Fixes</p>
                <p className="text-[var(--text-secondary)] mt-0.5">Developer-approved</p>
              </div>
              <div>
                <p className="font-semibold text-[var(--text-primary)]">Full Lifecycle</p>
                <p className="text-[var(--text-secondary)] mt-0.5">Open to Verified</p>
              </div>
            </div>
          </div>

          {/* Authentic Product UI Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                  <Terminal className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span>defect-shield / analyzer / webhookController.js</span>
                </div>
                <Badge tone="Critical">Critical · 94% Confidence</Badge>
              </div>

              <div className="p-4 space-y-3.5 text-xs">
                <div className="p-3 rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold mb-1">
                    Root Cause Identified
                  </p>
                  <p className="text-[var(--text-primary)] leading-relaxed">
                    <code className="font-mono text-[var(--accent-secondary)]">event.data.object.customer.id</code> throws{' '}
                    <span className="text-[var(--status-critical)] font-mono">TypeError</span> when guest checkout omits the nested customer object.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-md bg-[var(--bg-primary)] border border-[#EF4444]/30">
                    <p className="text-[11px] text-[#EF4444] font-semibold mb-1.5">- Original</p>
                    <pre className="font-mono text-[11px] text-[var(--text-secondary)] whitespace-pre-wrap">
{`const id =
  event.data.object.customer.id;`}
                    </pre>
                  </div>
                  <div className="p-3 rounded-md bg-[var(--bg-primary)] border border-[#14B8A6]/40">
                    <p className="text-[11px] text-[#14B8A6] font-semibold mb-1.5">+ Suggested Fix</p>
                    <pre className="font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap">
{`const id =
  event?.data?.object?.customer?.id ?? null;`}
                    </pre>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px] text-[var(--text-secondary)]">
                  <span>2 regression test cases generated</span>
                  <span className="text-[var(--accent-primary)] font-medium">Ready for Bug Report →</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Introduction & How It Works */}
      <section id="how-it-works" className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold">From Cryptic Stack Trace to Verified Fix</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-2">
              Built for independent developers and lean engineering teams who need clarity without enterprise setup overhead.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {[
              { step: '01', title: 'Submit Context', desc: 'Paste an error message, stack trace, source snippet, or upload a screenshot.' },
              { step: '02', title: 'Inspect Root Cause', desc: 'Gemini returns structured classification, severity, and a clear technical explanation.' },
              { step: '03', title: 'Review & Test', desc: 'Compare before/after code diffs and generate edge-case unit tests before applying.' },
              { step: '04', title: 'Track & Verify', desc: 'Convert analyses into tracked bugs and monitor resolution trends per project.' },
            ].map((item) => (
              <div key={item.step} className="p-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <span className="font-mono text-xs text-[var(--accent-primary)] font-semibold">{item.step}</span>
                <h3 className="text-base font-semibold mt-2">{item.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Feature Showcase */}
      <section id="features" className="py-16 max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold">Complete Debugging & Defect Workspace</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            Six specialized AI tools integrated directly with project management, bug tracking, and real analytics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="p-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
                <div className="w-9 h-9 rounded-md bg-[var(--bg-secondary)] border border-[var(--border-subtle)] flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[var(--accent-primary)]" />
                </div>
                <h3 className="text-base font-semibold">{f.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Security Highlights & Developer Benefits */}
      <section id="security" className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)]">
              <Lock className="w-4 h-4" />
              <span>SECURITY-FIRST ARCHITECTURE</span>
            </div>
            <h2 className="text-2xl font-bold">Engineered for Safe AI Debugging</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Defect Shield enforces strict server-side ownership, Zod schema validation, NoSQL injection sanitization, and zero automatic code execution.
            </p>
            <ul className="space-y-2.5 text-sm pt-2">
              {[
                'Backend-only Gemini API credentials — zero client exposure',
                'bcrypt password hashing & JWT-authenticated API routes',
                'Strict image MIME & 5 MB size validation on screenshot uploads',
                'Rate-limited AI endpoints and production-safe error responses',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-xs text-[var(--text-primary)]">
                  <CheckCircle2 className="w-4 h-4 text-[var(--status-success)] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-4">
            <h3 className="text-lg font-bold">Why Developers Choose Defect Shield</h3>
            <div className="space-y-3 text-xs text-[var(--text-secondary)] leading-relaxed">
              <p>
                <strong className="text-[var(--text-primary)]">No context loss:</strong> Stop losing fixes in ephemeral chat tabs. Every analysis is linked to your project and bug record.
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">Learn while shipping:</strong> Understand *why* a defect happened with clear explanations and prevention recommendations.
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">Real defect metrics:</strong> Monitor resolution rates, severity distribution, and recurring error categories across your codebase.
              </p>
            </div>
            <div className="pt-2">
              <Link to="/register">
                <Button>Create Free Workspace</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <h2 className="text-2xl font-bold text-center">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((item, idx) => (
            <div key={item.q} className="border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-surface)] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-semibold cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 text-[var(--text-secondary)] transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border-subtle)] pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-8 bg-[var(--bg-secondary)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--accent-primary)]" />
            <span className="font-semibold text-[var(--text-primary)]">Defect Shield</span>
            <span>— Intelligent Software Reliability Partner</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-[var(--text-primary)]">Sign In</Link>
            <Link to="/register" className="hover:text-[var(--text-primary)]">Register</Link>
            <a href="#features" className="hover:text-[var(--text-primary)]">Features</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
