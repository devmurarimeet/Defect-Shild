import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import {
  Shield,
  Sparkles,
  Wrench,
  FileSearch,
  FlaskConical,
  CheckCircle2,
  ArrowRight,
  Lock,
  Layers,
  Zap,
  Menu,
  X,
  BarChart3,
  Bug,
  Terminal,
} from 'lucide-react';
import { Button, Badge } from '../components/common/UI';

const HeroScene3D = lazy(() => import('../components/3d/HeroScene3D'));

const benefits = [
  {
    icon: Zap,
    title: 'Zero-Setup Debugging',
    desc: 'Paste stack traces, code snippets, or error screenshots without installing heavy production SDKs.',
  },
  {
    icon: Lock,
    title: 'Security-First AI',
    desc: 'Gemini API keys stay strictly on the server. User code is never executed automatically.',
  },
  {
    icon: Layers,
    title: 'Full Defect Lifecycle',
    desc: 'Move seamlessly from root-cause analysis to tracked bugs, unit tests, and resolution analytics.',
  },
];

const steps = [
  { num: '01', title: 'Submit Error Context', desc: 'Provide an error message, stack trace, source code, or screenshot.' },
  { num: '02', title: 'Inspect Root Cause', desc: 'Receive structured classification, severity, and a clear technical explanation.' },
  { num: '03', title: 'Review Safe Diffs', desc: 'Compare before and after code side-by-side before approving any fix.' },
  { num: '04', title: 'Generate Tests & Track', desc: 'Create edge-case unit tests and log the defect directly to your project.' },
];

const aiTabs = [
  {
    id: 'analyzer',
    label: 'AI Bug Analyzer',
    icon: Sparkles,
    eyebrow: 'ROOT CAUSE DIAGNOSIS',
    title: 'Pinpoint Root Causes in Seconds',
    desc: 'Submit error messages, stack traces, expected vs. actual behavior, and code snippets. Receive structured error classification, severity, confidence score, and prevention tips.',
    previewTitle: 'Null / Undefined Property Dereference',
    previewBadge: 'Critical · 94%',
    code: `// Root Cause: Guest checkout omits nested customer object
const customerId = event?.data?.object?.customer?.id ?? null;
if (!customerId) return res.status(200).json({ skipped: true });`,
  },
  {
    id: 'fixer',
    label: 'AI Code Fixer',
    icon: Wrench,
    eyebrow: 'SAFE DIFF REMEDIATION',
    title: 'Side-by-Side Fixes with Developer Approval',
    desc: 'Review every suggested change with clear explanations. Defect Shield never overwrites your source code automatically—you stay in complete control.',
    previewTitle: 'Before → After Diff Comparison',
    previewBadge: 'Requires Approval',
    code: `- const total = subtotal - coupon.amount;
+ const total = Math.max(0, subtotal - coupon.amount);`,
  },
  {
    id: 'reviewer',
    label: 'AI Code Reviewer',
    icon: FileSearch,
    eyebrow: 'QUALITY & SECURITY AUDIT',
    title: 'Catch Security & Performance Hotspots Early',
    desc: 'Audit code quality, readability, maintainability, performance bottlenecks, and security weaknesses with an actionable quality score.',
    previewTitle: 'Review Score: 88 / 100',
    previewBadge: 'Security Verified',
    code: `// Finding [High]: Enforce JWT algorithm pinning inside Keyfunc
if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
  return nil, errors.New("unexpected signing method")
}`,
  },
  {
    id: 'tests',
    label: 'Test Case Generator',
    icon: FlaskConical,
    eyebrow: 'AUTOMATED TEST STUDIO',
    title: 'Positive, Negative & Edge-Case Test Suites',
    desc: 'Automatically generate positive, negative, boundary, and edge test cases along with runnable Vitest, Jest, or PyTest unit test suites.',
    previewTitle: 'Vitest Suite · 4 Cases Generated',
    previewBadge: '100% Schema Valid',
    code: `describe('applyCoupon', () => {
  it('clamps negative totals to zero', () => {
    expect(applyCoupon(20, { amount: 50 })).toBe(0);
  });
});`,
  },
];

export default function LandingPage() {
  const [mobileNav, setMobileNav] = useState(false);
  const [activeTab, setActiveTab] = useState('analyzer');

  const currentTab = aiTabs.find((t) => t.id === activeTab) || aiTabs[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FFFFFF] text-[#171A3B]">
        {/* 1. Crisp Sticky Navigation Bar */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5 font-extrabold text-[#171A3B]">
              <div className="w-9 h-9 rounded-xl bg-[#7138E8] flex items-center justify-center shadow-sm shadow-[#7138E8]/30">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-lg tracking-tight">Defect Shield</span>
            </Link>

            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B]">
              <a href="#benefits" className="hover:text-[#7138E8] transition-colors">Benefits</a>
              <a href="#how-it-works" className="hover:text-[#7138E8] transition-colors">Workflow</a>
              <a href="#features" className="hover:text-[#7138E8] transition-colors">AI Suite</a>
              <a href="#preview" className="hover:text-[#7138E8] transition-colors">Dashboard</a>
            </nav>

            <div className="hidden md:flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" size="sm">Sign In</Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Get Started Free</Button>
              </Link>
            </div>

            <button
              type="button"
              className="md:hidden p-2 rounded-lg text-[#171A3B] hover:bg-[#F3F0FF]"
              onClick={() => setMobileNav((v) => !v)}
              aria-label="Toggle mobile menu"
            >
              {mobileNav ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {mobileNav && (
            <div className="md:hidden border-t border-[#E5E7EB] bg-white px-4 py-4 space-y-3">
              <div className="flex flex-col space-y-2 text-sm font-medium text-[#171A3B]">
                <a href="#benefits" onClick={() => setMobileNav(false)}>Benefits</a>
                <a href="#how-it-works" onClick={() => setMobileNav(false)}>Workflow</a>
                <a href="#features" onClick={() => setMobileNav(false)}>AI Suite</a>
                <a href="#preview" onClick={() => setMobileNav(false)}>Dashboard</a>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-[#E5E7EB]">
                <Link to="/login" className="flex-1"><Button variant="secondary" className="w-full">Sign In</Button></Link>
                <Link to="/register" className="flex-1"><Button className="w-full">Get Started Free</Button></Link>
              </div>
            </div>
          )}
        </header>

        {/* 2. Bespoke 3D Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#F3F0FF] via-[#F9F7FF] to-[#FFFFFF] pt-12 pb-16 sm:pt-16 sm:pb-24 border-b border-[#E5E7EB]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#9B6DFF]/30 shadow-xs text-xs font-semibold text-[#7138E8]">
                <Sparkles className="w-3.5 h-3.5 text-[#FF851B]" />
                <span>AI-Powered Software Reliability Partner</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.08] text-[#171A3B]">
                Find Bugs. Fix Faster. Build Better.
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
                Your intelligent AI-powered debugging partner. Analyze errors, understand root causes, generate fixes, and improve software reliability.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link to="/register">
                  <Button size="lg">
                    <span>Get Started Free</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <a href="#features">
                  <Button variant="secondary" size="lg">Explore Features</Button>
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E5E7EB] text-xs font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" /> Structured RCA
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" /> Approved Diffs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" /> Full Bug Lifecycle
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <Suspense
                fallback={
                  <div className="w-full h-[380px] rounded-3xl bg-white border border-[#E5E7EB] flex items-center justify-center text-sm text-[#64748B]">
                    Loading 3D Workspace...
                  </div>
                }
              >
                <HeroScene3D />
              </Suspense>
            </motion.div>
          </div>
        </section>

        {/* 3. Trusted Engineering Benefits */}
        <section id="benefits" className="py-16 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <Badge tone="accent">Why Defect Shield</Badge>
                <h2 className="text-2xl sm:text-3xl font-extrabold mt-3 text-[#171A3B]">
                  Built for Real Engineering Workflows
                </h2>
              </div>
              <p className="text-sm text-[#64748B] max-w-md">
                Stop losing fixes across disconnected terminal logs and ephemeral chat windows.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {benefits.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.title}
                    className="bg-[#F3F0FF]/55 border border-[#E5E7EB] rounded-2xl aurora-card-interactive p-6 space-y-3"
                  >
                    <div className="w-11 h-11 rounded-xl bg-white border border-[#E5E7EB] shadow-xs flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#7138E8]" />
                    </div>
                    <h3 className="text-base font-bold text-[#171A3B]">{b.title}</h3>
                    <p className="text-sm text-[#64748B] leading-relaxed">{b.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. How Defect Shield Works – 3D Step Cards */}
        <section id="how-it-works" className="py-16 bg-[#F3F0FF]/60 border-y border-[#E5E7EB]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="text-center max-w-2xl mx-auto">
              <Badge tone="orange">Workflow</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-3 text-[#171A3B]">
                How Defect Shield Works
              </h2>
              <p className="text-sm text-[#64748B] mt-2">
                Four structured steps from failing stack trace to verified resolution.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 perspective-1000">
              {steps.map((s) => (
                <div
                  key={s.num}
                  className="bg-white border border-[#E5E7EB] rounded-2xl shadow-sm aurora-card-interactive p-6 space-y-3"
                >
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#7138E8] text-white font-mono text-xs font-bold">
                    {s.num}
                  </span>
                  <h3 className="text-base font-bold text-[#171A3B]">{s.title}</h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Interactive Tabbed AI Suite Showcase */}
        <section id="features" className="py-16 max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <Badge tone="accent">Intelligent Debugging Suite</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-3 text-[#171A3B]">
              Six Specialized AI Tools in One Workspace
            </h2>
            <p className="text-sm text-[#64748B] mt-2">
              Select a module below to inspect how Defect Shield diagnoses, fixes, reviews, and tests your code.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {aiTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#7138E8] text-white shadow-sm shadow-[#7138E8]/30'
                      : 'bg-[#F3F0FF] text-[#171A3B] hover:bg-[#E9E3FF]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-3xl shadow-[0_18px_50px_-16px_rgba(23,26,59,0.1)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold tracking-wider text-[#7138E8]">{currentTab.eyebrow}</span>
              <h3 className="text-2xl font-extrabold text-[#171A3B]">{currentTab.title}</h3>
              <p className="text-sm text-[#64748B] leading-relaxed">{currentTab.desc}</p>
              <div className="pt-2">
                <Link to="/register">
                  <Button size="md">
                    <span>Try {currentTab.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#171A3B] text-white overflow-hidden border border-[#7138E8]/40 shadow-lg">
              <div className="flex items-center justify-between px-4 py-3 bg-[#111330] border-b border-white/10 text-xs">
                <span className="font-mono text-[#C4B5FD] inline-flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-[#9B6DFF]" />
                  {currentTab.previewTitle}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#7138E8]/30 text-[#E9D5FF] font-semibold">
                  {currentTab.previewBadge}
                </span>
              </div>
              <pre className="p-5 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
                {currentTab.code}
              </pre>
            </div>
          </div>
        </section>

        {/* 6. Product Dashboard Preview */}
        <section id="preview" className="py-16 bg-[#F3F0FF]/50 border-t border-[#E5E7EB]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <Badge tone="accent">Workspace Preview</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-3 text-[#171A3B]">
                One Unified Command Center for Defects & AI Insights
              </h2>
            </div>

            <div className="bg-white rounded-3xl overflow-hidden border border-[#E5E7EB] shadow-xl grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-3 bg-[#171A3B] text-white p-5 space-y-4">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Shield className="w-4 h-4 text-[#9B6DFF]" />
                  <span>Defect Shield</span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="px-3 py-2 rounded-lg bg-[#7138E8] text-white font-semibold">Dashboard</div>
                  <div className="px-3 py-2 rounded-lg">Projects</div>
                  <div className="px-3 py-2 rounded-lg">AI Bug Analyzer</div>
                  <div className="px-3 py-2 rounded-lg">Bug Management</div>
                  <div className="px-3 py-2 rounded-lg">Analytics</div>
                </div>
              </div>
              <div className="md:col-span-9 bg-[#F3F0FF]/45 p-6 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Projects', val: '8', icon: Layers },
                    { label: 'Total Bugs', val: '30', icon: Bug },
                    { label: 'Test Coverage', val: '60%', icon: CheckCircle2 },
                    { label: 'Code Quality', val: '83/100', icon: BarChart3 },
                  ].map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                      <div key={kpi.label} className="bg-white rounded-xl p-3.5 border border-[#E5E7EB]">
                        <div className="flex items-center justify-between text-xs text-[#64748B]">
                          <span>{kpi.label}</span>
                          <Icon className="w-3.5 h-3.5 text-[#7138E8]" />
                        </div>
                        <p className="text-xl font-extrabold font-mono text-[#171A3B] mt-1">{kpi.val}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="bg-white rounded-xl p-4 border border-[#E5E7EB] text-xs text-[#64748B] flex items-center justify-between">
                  <span>Real-time MongoDB aggregations power every chart, trend, and error history record.</span>
                  <Link to="/register" className="text-[#7138E8] font-semibold hover:underline shrink-0 ml-3">
                    Open Workspace →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Strong Final CTA Section */}
        <section className="py-16 px-4 sm:px-6 bg-white">
          <div className="max-w-5xl mx-auto rounded-3xl bg-[#171A3B] text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to Ship More Reliable Software?</h2>
              <p className="text-sm text-slate-300">
                Create your free Defect Shield workspace and start diagnosing bugs with structured AI insights.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link to="/register">
                <Button variant="orange" size="lg">
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* 8. Professional Footer */}
        <footer className="border-t border-[#E5E7EB] bg-[#F3F0FF]/40 py-8">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#7138E8]" />
              <span className="font-bold text-[#171A3B]">Defect Shield</span>
              <span>— Find Bugs. Fix Faster. Build Better.</span>
            </div>
            <div className="flex items-center gap-6">
              <Link to="/login" className="hover:text-[#7138E8]">Sign In</Link>
              <Link to="/register" className="hover:text-[#7138E8]">Create Account</Link>
              <a href="#features" className="hover:text-[#7138E8]">Features</a>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
