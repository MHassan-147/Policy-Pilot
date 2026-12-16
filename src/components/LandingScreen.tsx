import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Cpu,
  Layers,
  Lock,
  Moon,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';

interface LandingScreenProps {
  onEnterStudio: () => void;
  onEnterWorkspace: () => void;
  darkMode: boolean;
  setDarkMode: (next: boolean) => void;
}

export function LandingScreen({
  onEnterStudio,
  onEnterWorkspace,
  darkMode,
  setDarkMode,
}: LandingScreenProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [email, setEmail] = useState('alex.rivera@acmecorp.ai');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % 4);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  const miniDialogue = [
    {
      who: 'Worker Agent',
      badge: 'POLICY DRAFT',
      color: 'indigo',
      text: '“Employees may paste support tickets, code snippets, and salary sheets into free public AI chatbots.”',
    },
    {
      who: 'Audit Agent',
      badge: 'RULE VIOLATION',
      color: 'rose',
      text: 'Flagged: Public AI chatbots may store prompts for training and expose private customer and employee data.',
    },
    {
      who: 'Worker Agent',
      badge: 'SUGGESTED FIX',
      color: 'indigo',
      text: 'Suggested rewrite for Clause 3: Require approved company AI tools that never store or train on data.',
    },
    {
      who: 'Audit Agent',
      badge: 'READY TO APPROVE • 97/100',
      color: 'emerald',
      text: 'All rules satisfied across GDPR, SOC 2, and AI safety guidelines. Ready for your sign-off.',
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#0B0F19] dark:text-slate-100 flex flex-col justify-between">
      {/* Ambient Gradient Mesh */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-indigo-500/20 blur-[120px] animate-pulse" />
        <div className="absolute top-1/3 -right-32 h-[460px] w-[460px] rounded-full bg-violet-600/15 blur-[120px]" />
        <div className="absolute -bottom-32 left-1/3 h-[400px] w-[400px] rounded-full bg-emerald-500/10 blur-[110px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <ShieldCheck className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight">PolicyPilot</span>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
            <Sparkles className="h-3 w-3" /> Smart Compliance Checker
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Toggle theme"
          >
            {darkMode ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>
          <button
            type="button"
            onClick={onEnterStudio}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 transition cursor-pointer"
          >
            Try PolicyPilot
          </button>
        </div>
      </header>

      {/* Main Hero */}
      <main className="relative z-10 max-w-7xl w-full mx-auto px-6 py-10 lg:py-16 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            AI Rule Checking &amp; Safe Line-by-Line Rewrites
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08]">
            Proposals that{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
              stay safe and compliant.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            Add your own rules and proposals, see exactly{' '}
            <strong className="text-slate-900 dark:text-white">why</strong> any line breaks a rule,
            and review AI-suggested fixes. You stay in control—nothing changes unless you{' '}
            <strong className="text-slate-900 dark:text-white">Accept</strong> or{' '}
            <strong className="text-slate-900 dark:text-white">Edit</strong> it.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onEnterStudio}
              className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-xl shadow-indigo-500/25 transition-all cursor-pointer"
            >
              <Layers className="h-4 w-4" />
              Open 3-Step Studio
              <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <button
              type="button"
              onClick={onEnterWorkspace}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 hover:border-indigo-500/50 transition cursor-pointer"
            >
              Open Agent Workspace
            </button>
          </div>

          {/* Live Mini Agent Debate Card */}
          <div className="pt-4">
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                  HOW THE AI AGENTS CHECK YOUR PROPOSAL
                </div>
                <div className="flex gap-1.5">
                  {[0, 1, 2, 3].map((idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 w-6 rounded-sm transition-all ${
                        stepIndex === idx ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {miniDialogue.map((item, idx) => {
                  const active = idx === stepIndex;
                  const badgeStyles =
                    item.color === 'rose'
                      ? 'bg-rose-500/15 text-rose-500 border-rose-500/30'
                      : item.color === 'emerald'
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30';
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border transition-all duration-300 ${
                        active
                          ? 'border-indigo-500/50 bg-indigo-500/5 scale-[1.01]'
                          : 'border-transparent opacity-55'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold flex items-center gap-1.5">
                          {item.color === 'indigo' ? (
                            <Bot className="h-3.5 w-3.5 text-indigo-400" />
                          ) : (
                            <Shield className="h-3.5 w-3.5 text-emerald-400" />
                          )}
                          {item.who}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${badgeStyles}`}
                        >
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{item.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Team Workspace Access Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold">Team Workspace</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Sign in to start reviewing policies &amp; contracts
                </p>
              </div>
              <Lock className="h-5 w-5 text-indigo-400" />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Work Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Organization
                </label>
                <div className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-950/60 text-sm flex items-center justify-between">
                  <span className="font-medium">Acme Corp Legal &amp; InfoSec</span>
                  <span className="text-xs font-mono text-emerald-500">Ready</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onEnterStudio}
                className="w-full py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 transition cursor-pointer"
              >
                Start in 3-Step Studio
              </button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white dark:bg-slate-900 px-2 text-slate-400">
                    or
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onEnterWorkspace}
                className="w-full py-2.5 rounded-xl text-sm font-semibold border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                Go to Agent Workspace
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 max-w-7xl w-full mx-auto px-6 py-4 text-xs text-slate-500 flex flex-wrap justify-between gap-2 border-t border-slate-200/50 dark:border-slate-800/50">
        <span>PolicyPilot • Clear AI Compliance &amp; Proposal Review</span>
        <span>
          Shortcut:{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono">⌘K</kbd>{' '}
          Navigation Menu
        </span>
      </footer>
    </div>
  );
}
