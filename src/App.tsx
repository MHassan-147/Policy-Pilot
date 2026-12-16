import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  History,
  Layers,
  LayoutDashboard,
  Moon,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {
  INITIAL_MESSAGES,
  INITIAL_PROPOSAL_DOC,
  INITIAL_REASONING_STEPS,
  INITIAL_REGULATIONS,
  INITIAL_VIOLATIONS,
} from './data/platformData';
import {
  evaluateCustomDocument,
  evaluateStudioIntoWorkspace,
  generateDraftProposalFromPrompt,
} from './services/complianceEngine';
import {
  AccountProfile,
  DEFAULT_ACCOUNT_PROFILE,
} from './services/backendConfig';
import {
  AgentMessage,
  AppScreen,
  ProposalDocument,
  ReasoningStep,
  RegulationItem,
  ViolationItem,
} from './types/compliance';
import { LandingScreen } from './components/LandingScreen';
import { ComplianceStudioScreen } from './components/ComplianceStudioScreen';
import { LiveWorkspaceScreen } from './components/LiveWorkspaceScreen';
import { ViolationDetailDrawer } from './components/ViolationDetailDrawer';
import { DashboardScreen } from './components/DashboardScreen';
import { NewProposalScreen } from './components/NewProposalScreen';
import { KnowledgeBaseScreen } from './components/KnowledgeBaseScreen';
import { AuditLogScreen } from './components/AuditLogScreen';
import { ExportReportModal } from './components/ExportReportModal';
import { CommandPalette } from './components/CommandPalette';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [screen, setScreen] = useState<AppScreen>('landing');
  const [regulations, setRegulations] =
    useState<RegulationItem[]>(INITIAL_REGULATIONS);
  const [doc, setDoc] = useState<ProposalDocument>(INITIAL_PROPOSAL_DOC);
  const [violations, setViolations] =
    useState<Record<string, ViolationItem>>(INITIAL_VIOLATIONS);
  const [messages, setMessages] = useState<AgentMessage[]>(INITIAL_MESSAGES);
  const [reasoningSteps, setReasoningSteps] = useState<ReasoningStep[]>(
    INITIAL_REASONING_STEPS
  );
  const [activeClauseId, setActiveClauseId] = useState('cl-2');
  const [drawerViolationId, setDrawerViolationId] = useState<string | null>(
    null
  );
  const [exportReportData, setExportReportData] = useState<{
    id: string;
    title: string;
    score: number;
    hash?: string;
  } | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [account, setAccount] = useState<AccountProfile>(DEFAULT_ACCOUNT_PROFILE);
  const [proposalsCheckedCount, setProposalsCheckedCount] = useState(142);
  const [toast, setToast] = useState<string | null>(null);
  const [activeGraphNode, setActiveGraphNode] = useState('policy');

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const complianceScore = useMemo(() => {
    const items = Object.values(violations);
    if (items.length === 0) return 100;
    const totalImpact = items.reduce((acc, v) => acc + v.scoreImpact, 0);
    const base = Math.max(40, 97 - totalImpact);
    const gained = items.reduce(
      (acc, v) =>
        v.status === 'accepted' || v.status === 'edited'
          ? acc + v.scoreImpact
          : acc,
      0
    );
    return Math.min(97, base + gained);
  }, [violations]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key === ',') {
        e.preventDefault();
        setSettingsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setSettingsOpen(false);
        setDrawerViolationId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleAcceptFix = useCallback(
    (violationId: string) => {
      setViolations((prev) => ({
        ...prev,
        [violationId]: { ...prev[violationId], status: 'accepted' },
      }));
      setDrawerViolationId(null);
      setActiveGraphNode('approve');
      showToast('Redline accepted — Compliance Score recalculated');
    },
    [showToast]
  );

  const handleEditFix = useCallback(
    (violationId: string, editedText: string) => {
      setViolations((prev) => ({
        ...prev,
        [violationId]: {
          ...prev[violationId],
          status: 'edited',
          editedText,
        },
      }));
      setDrawerViolationId(null);
      setActiveGraphNode('approve');
      showToast('Custom edit applied — Compliance Score recalculated');
    },
    [showToast]
  );

  const handleRejectFix = useCallback(
    (violationId: string, note?: string) => {
      setViolations((prev) => ({
        ...prev,
        [violationId]: {
          ...prev[violationId],
          status: 'rejected',
          decisionNote: note,
        },
      }));
      setDrawerViolationId(null);
      showToast('Suggestion rejected — Original clause preserved');
    },
    [showToast]
  );

  const handleRevertFix = useCallback(
    (violationId: string) => {
      setViolations((prev) => ({
        ...prev,
        [violationId]: {
          ...prev[violationId],
          status: 'open',
          editedText: undefined,
          decisionNote: undefined,
        },
      }));
      showToast('Reverted clause to open review');
    },
    [showToast]
  );

  const handleAcceptAllFixes = useCallback(() => {
    setViolations((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (next[k].status === 'open') {
          next[k] = { ...next[k], status: 'accepted' };
        }
      });
      return next;
    });
    setActiveGraphNode('approve');
    showToast('All pending AI redlines applied');
  }, [showToast]);

  const handleAnalyzeCustomDocument = useCallback(
    (payload: { title: string; counterparty: string; rawText: string }) => {
      const result = evaluateCustomDocument(
        payload.title,
        payload.counterparty,
        payload.rawText,
        regulations
      );
      setDoc(result.doc);
      setViolations(result.violations);
      setReasoningSteps(result.reasoningSteps);
      setMessages(result.messages);
      setActiveClauseId(result.doc.clauses[0]?.id ?? '');
      setActiveGraphNode(
        Object.keys(result.violations).length > 0 ? 'policy' : 'approve'
      );
      setScreen('workspace');
      setProposalsCheckedCount((c) => c + 1);
      const count = Object.keys(result.violations).length;
      showToast(
        count > 0
          ? `Analyzed "${result.doc.title}" — ${count} violation(s) flagged`
          : `Analyzed "${result.doc.title}" — 100% compliant`
      );
    },
    [regulations, showToast]
  );

  const handleDraftWithAI = useCallback(
    (prompt: string) => {
      const draft = generateDraftProposalFromPrompt(prompt);
      handleAnalyzeCustomDocument(draft);
    },
    [handleAnalyzeCustomDocument]
  );

  const handleSendStudioToWorkspace = useCallback(
    (payload: {
      title: string;
      content: string;
      rules: Parameters<typeof evaluateStudioIntoWorkspace>[2];
    }) => {
      const result = evaluateStudioIntoWorkspace(
        payload.title,
        payload.content,
        payload.rules
      );
      setDoc(result.doc);
      setViolations(result.violations);
      setReasoningSteps(result.reasoningSteps);
      setMessages(result.messages);
      setActiveClauseId(result.doc.clauses[0]?.id ?? '');
      setActiveGraphNode(
        Object.keys(result.violations).length > 0 ? 'policy' : 'approve'
      );
      setScreen('workspace');
      const count = Object.keys(result.violations).length;
      showToast(
        count > 0
          ? `Opened "${result.doc.title}" in Agent Workspace (${count} issue(s) flagged)`
          : `Opened "${result.doc.title}" in Agent Workspace (All compliant)`
      );
    },
    [showToast]
  );

  const handleAddRegulation = useCallback(
    (reg: RegulationItem) => {
      setRegulations((prev) => [reg, ...prev]);
      showToast(`Activated rule "${reg.code}" in Knowledge Base`);
    },
    [showToast]
  );

  const handleToggleRegulationStatus = useCallback((regId: string) => {
    setRegulations((prev) =>
      prev.map((r) =>
        r.id === regId
          ? { ...r, status: r.status === 'Active' ? 'Paused' : 'Active' }
          : r
      )
    );
  }, []);

  if (screen === 'landing') {
    return (
      <LandingScreen
        onEnterStudio={() => setScreen('studio')}
        onEnterWorkspace={() => setScreen('workspace')}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
    );
  }

  const navItems: Array<{
    id: AppScreen;
    label: string;
    icon: typeof ShieldCheck;
  }> = [
    { id: 'studio', label: '3-Step Studio', icon: Layers },
    { id: 'workspace', label: 'Agent Workspace', icon: ShieldCheck },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new', label: 'New Proposal', icon: PlusCircle },
    { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen },
    { id: 'audit', label: 'Audit Log', icon: History },
  ];

  const activeViolation = drawerViolationId
    ? violations[drawerViolationId] ?? null
    : null;
  const activeClauseForDrawer = activeViolation
    ? doc.clauses.find((c) => c.id === activeViolation.clauseId)
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B0F19] dark:text-slate-100 flex flex-col">
      {/* Top Navigation Shell */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800/90 bg-white/85 dark:bg-[#0B0F19]/85 backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setScreen('landing')}
              className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
            >
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/25">
                <ShieldCheck className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-lg tracking-tight whitespace-nowrap">
                PolicyPilot
              </span>
            </button>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = screen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScreen(item.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 transition cursor-pointer whitespace-nowrap"
            >
              <Settings className="h-3.5 w-3.5 text-indigo-500" />
              <span>Settings</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle color theme"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-700" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Bar */}
        <div className="flex md:hidden overflow-x-auto px-4 py-2 gap-1.5 border-t border-slate-200 dark:border-slate-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 flex items-center gap-1.5 cursor-pointer ${
                  screen === item.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs sm:text-sm font-semibold shadow-2xl border border-white/10 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
          {toast}
        </div>
      )}

      {/* Active Screen Viewport */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {screen === 'studio' && (
          <ComplianceStudioScreen
            onSendToWorkspace={handleSendStudioToWorkspace}
            onShowToast={showToast}
          />
        )}

        {screen === 'workspace' && (
          <LiveWorkspaceScreen
            doc={doc}
            violations={violations}
            messages={messages}
            reasoningSteps={reasoningSteps}
            complianceScore={complianceScore}
            activeClauseId={activeClauseId}
            setActiveClauseId={setActiveClauseId}
            onOpenViolation={(vId) => setDrawerViolationId(vId)}
            onAcceptFix={handleAcceptFix}
            onEditFix={handleEditFix}
            onRejectFix={handleRejectFix}
            onRevertFix={handleRevertFix}
            onAcceptAllFixes={handleAcceptAllFixes}
            activeGraphNode={activeGraphNode}
            onOpenExportModal={() =>
              setExportReportData({
                id: doc.id,
                title: doc.title,
                score: complianceScore,
                hash: '0x9f84c29a771b402d88f1e41b',
              })
            }
          />
        )}

        {screen === 'dashboard' && (
          <DashboardScreen
            liveScore={complianceScore}
            onOpenWorkspace={() => setScreen('workspace')}
            onNavigate={setScreen}
          />
        )}

        {screen === 'new' && (
          <NewProposalScreen
            regulations={regulations}
            onDraftWithAI={handleDraftWithAI}
            onAnalyzeCustomDocument={handleAnalyzeCustomDocument}
          />
        )}

        {screen === 'knowledge' && (
          <KnowledgeBaseScreen
            regulations={regulations}
            onAddRegulation={handleAddRegulation}
            onToggleRegulationStatus={handleToggleRegulationStatus}
          />
        )}

        {screen === 'audit' && (
          <AuditLogScreen
            liveScore={complianceScore}
            currentProposalId={doc.id}
            currentProposalTitle={doc.title}
            onOpenReportModal={(row) => setExportReportData(row)}
          />
        )}
      </main>

      {/* Violation Detail Slide-Over Drawer */}
      <ViolationDetailDrawer
        violation={activeViolation}
        clause={activeClauseForDrawer}
        onClose={() => setDrawerViolationId(null)}
        onAcceptFix={handleAcceptFix}
        onEditFix={handleEditFix}
        onRejectFix={handleRejectFix}
        onRevertFix={handleRevertFix}
      />

      {/* Export Certificate Modal */}
      <ExportReportModal
        report={exportReportData}
        doc={doc}
        violations={violations}
        onClose={() => setExportReportData(null)}
      />

      {/* Cmd+K Command Palette */}
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onNavigate={setScreen}
        onOpenSettings={() => setSettingsOpen(true)}
        onToggleTheme={() => setDarkMode((d) => !d)}
      />

      {/* Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        account={account}
        onSaveAccount={setAccount}
        activeRulesCount={regulations.filter((r) => r.status === 'Active').length}
        proposalsCheckedCount={proposalsCheckedCount}
        onShowToast={showToast}
      />
    </div>
  );
}
