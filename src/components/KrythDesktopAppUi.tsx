import { useState, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  AtSign,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronRight,
  Crosshair,
  Database,
  FileDiff,
  Folder,
  Globe,
  HardDrive,
  Lock,
  Paperclip,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { AGENT_STEPS, TERMINAL_LOGS, WORKSPACE_FILES } from '../data/workspaceData';
import { KrythLogo } from './KrythLogo';

export type KrythScreenId =
  | 'home'
  | 'execution'
  | 'browser'
  | 'memory'
  | 'skills'
  | 'settings';

interface KrythDesktopAppUiProps {
  screen: KrythScreenId;
  onSelectScreen?: (next: KrythScreenId) => void;
  interactive?: boolean;
}

const STARTER_CARDS = [
  {
    title: 'Explore the codebase',
    desc: 'Map this project and explain how the main pieces fit together.',
    target: 'execution' as KrythScreenId,
  },
  {
    title: 'Fix a bug',
    desc: 'Find the cause of the failing auth check and fix it. Show the diff.',
    target: 'execution' as KrythScreenId,
  },
  {
    title: 'Inspect local page',
    desc: 'Open the local API route in WebView2 and test unauthenticated state.',
    target: 'browser' as KrythScreenId,
  },
  {
    title: 'Audit checkpoints',
    desc: 'Review saved workspace snapshots and SQLite memory entries.',
    target: 'memory' as KrythScreenId,
  },
] as const;

const INITIAL_SKILLS = [
  { id: 'accessibility-engineer', desc: 'Keep coding workflows operable by keyboard, assistive tech, and scaling.', scope: 'Workspace', enabled: true },
  { id: 'agent-integration', desc: 'Connect agent sessions, plans, tool approvals, and streaming diffs.', scope: 'Workspace', enabled: true },
  { id: 'bridge-protocol', desc: 'KRYTH loopback WebSocket event and handshake contract reference.', scope: 'Builtin', enabled: true },
  { id: 'browser-engineer', desc: 'Drive embedded Edge WebView2 tabs and capture DOM snapshots.', scope: 'Builtin', enabled: true },
  { id: 'frontend-engineer', desc: 'Build typed and accessible React workspace views with live diffs.', scope: 'Global', enabled: false },
];

const INITIAL_MEMORIES = [
  { id: 'mem-1', key: 'auth-cookie', text: 'HTTP-only cookie kryth_session issued via POST /api/auth/login.' },
  { id: 'mem-2', key: 'boundary', text: 'Canonical resolve_path() blocks ../ traversal and external NTFS junctions.' },
];

export function KrythDesktopAppUi({
  screen,
  onSelectScreen,
  interactive = true,
}: KrythDesktopAppUiProps) {
  const [composerText, setComposerText] = useState('');
  const [selectedFilePath, setSelectedFilePath] = useState(WORKSPACE_FILES[0].path);
  const [rightTab, setRightTab] = useState<'diff' | 'terminal'>('diff');
  const [expandedStep, setExpandedStep] = useState<string>('step-3');
  const [approvalState, setApprovalState] = useState<'pending' | 'approved' | 'denied'>('pending');
  const [browserAuth, setBrowserAuth] = useState(false);
  const [pickerArmed, setPickerArmed] = useState(false);
  const [pickedElement, setPickedElement] = useState<string | null>(null);

  const [memoryQuery, setMemoryQuery] = useState('');
  const [snapshotLabel, setSnapshotLabel] = useState('');
  const [snapshots, setSnapshots] = useState([
    { id: '5ed125a5', label: 'turn 1 · auth baseline', timestamp: '2026-12-24 16:01:34' },
  ]);

  const [skills, setSkills] = useState(INITIAL_SKILLS);
  const [skillsTab, setSkillsTab] = useState<'skills' | 'mcp'>('skills');
  const [settingsTab, setSettingsTab] = useState<'general' | 'models' | 'agent'>('general');
  const [startupOption, setStartupOption] = useState('Restore the previous workspace');

  const activeFile = WORKSPACE_FILES.find((f) => f.path === selectedFilePath) ?? WORKSPACE_FILES[0];

  const navClick = (next: KrythScreenId) => {
    if (interactive && onSelectScreen) onSelectScreen(next);
  };

  const handleRightTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setRightTab((prev) => (prev === 'diff' ? 'terminal' : 'diff'));
    }
  };

  const filteredMemories = INITIAL_MEMORIES.filter(
    (m) =>
      !memoryQuery.trim() ||
      m.key.toLowerCase().includes(memoryQuery.toLowerCase()) ||
      m.text.toLowerCase().includes(memoryQuery.toLowerCase())
  );

  const addSnapshot = () => {
    const label = snapshotLabel.trim() || `turn ${snapshots.length + 1} · checkpoint`;
    setSnapshots((prev) => [
      {
        id: Math.random().toString(16).slice(2, 10),
        label,
        timestamp: '2026-12-24 16:28:12',
      },
      ...prev,
    ]);
    setSnapshotLabel('');
  };

  const toggleSkill = (id: string) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white text-left text-[#111827] select-none">
      {/* Native Windows 11 Desktop Titlebar */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#E5E6EB] bg-white px-3.5">
        <div className="flex items-center gap-2">
          <KrythLogo className="h-4 w-4" width={16} height={16} />
          <span translate="no" className="text-[12px] font-medium text-[#111827]">
            KRYTH
          </span>
        </div>
        <div aria-hidden="true" className="flex items-center gap-3 text-[11px] text-[#6B7280]">
          <span>—</span>
          <span>□</span>
          <span>×</span>
        </div>
      </div>

      {/* Main Application Body: 212px Sidebar Rail + Fluid Workspace Content */}
      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[212px_1fr]">
        {/* Authentic #F9FAFB Sidebar matching real desktop app */}
        <aside className="hidden min-h-0 flex-col justify-between border-r border-[#E5E6EB] bg-[#F9FAFB] p-2.5 md:flex">
          <div className="space-y-3">
            <button
              type="button"
              disabled={!interactive}
              onClick={() => navClick('home')}
              className="flex h-8 w-full items-center gap-2 rounded-[6px] border border-[#E5E6EB] bg-white px-2.5 text-[12px] font-medium text-[#111827] transition-colors hover:bg-[#F2F3F5]"
            >
              <Plus className="h-3.5 w-3.5 text-[#454D5F]" strokeWidth={1.75} aria-hidden="true" />
              <span>New Task</span>
            </button>

            <div className="space-y-0.5 text-[12px]">
              <button
                type="button"
                disabled={!interactive}
                onClick={() => navClick('home')}
                className="flex h-8 w-full items-center gap-2 rounded-[6px] px-2 text-[#454D5F] transition-colors hover:bg-[#F2F3F5] hover:text-[#111827]"
              >
                <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Search</span>
              </button>
              <div className="flex h-8 items-center gap-2 rounded-[6px] px-2 text-[#6B7280]">
                <CalendarClock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Automations</span>
              </div>
              <button
                type="button"
                disabled={!interactive}
                onClick={() => navClick('skills')}
                className={`flex h-8 w-full items-center gap-2 rounded-[6px] px-2 transition-colors ${
                  screen === 'skills'
                    ? 'bg-[#EEF4FF] font-medium text-[#165DFF]'
                    : 'text-[#454D5F] hover:bg-[#F2F3F5] hover:text-[#111827]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Skills &amp; Plugins</span>
              </button>
              <button
                type="button"
                disabled={!interactive}
                onClick={() => navClick('memory')}
                className={`flex h-8 w-full items-center gap-2 rounded-[6px] px-2 transition-colors ${
                  screen === 'memory'
                    ? 'bg-[#EEF4FF] font-medium text-[#165DFF]'
                    : 'text-[#454D5F] hover:bg-[#F2F3F5] hover:text-[#111827]'
                }`}
              >
                <Database className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate">Memory &amp; Checkpoints</span>
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between px-2 pb-1 text-[11px] font-medium text-[#6B7280]">
                <span>Projects</span>
                <span aria-hidden="true">+</span>
              </div>
              <div className="space-y-0.5 text-[12px]">
                <button
                  type="button"
                  disabled={!interactive}
                  onClick={() => navClick('execution')}
                  className="flex h-7 w-full items-center gap-2 rounded-[6px] bg-[#EEF4FF] px-2 font-medium text-[#165DFF]"
                >
                  <Folder className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span translate="no" className="truncate">kryth</span>
                </button>
                <div className="flex h-7 items-center gap-2 rounded-[6px] px-2 text-[#454D5F]">
                  <Folder className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" strokeWidth={1.75} aria-hidden="true" />
                  <span translate="no" className="truncate">express-api</span>
                </div>
              </div>
            </div>

            <div>
              <div className="px-2 pb-1 text-[11px] font-medium text-[#6B7280]">Conversations</div>
              <div className="space-y-0.5 text-[12px]">
                <button
                  type="button"
                  disabled={!interactive}
                  onClick={() => navClick('execution')}
                  className={`flex h-7 w-full items-center rounded-[6px] px-2 text-left transition-colors ${
                    screen === 'execution'
                      ? 'bg-[#EEF4FF] font-medium text-[#111827]'
                      : 'text-[#454D5F] hover:bg-[#F2F3F5]'
                  }`}
                >
                  <span className="truncate">Add session auth &amp; tests</span>
                </button>
                <button
                  type="button"
                  disabled={!interactive}
                  onClick={() => navClick('browser')}
                  className={`flex h-7 w-full items-center rounded-[6px] px-2 text-left transition-colors ${
                    screen === 'browser'
                      ? 'bg-[#EEF4FF] font-medium text-[#111827]'
                      : 'text-[#454D5F] hover:bg-[#F2F3F5]'
                  }`}
                >
                  <span className="truncate">Verify WebView2 login route</span>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-1 border-t border-[#E5E6EB] pt-2">
            <button
              type="button"
              disabled={!interactive}
              onClick={() => navClick('settings')}
              className={`flex h-8 w-full items-center gap-2 rounded-[6px] px-2 text-[12px] transition-colors ${
                screen === 'settings'
                  ? 'bg-[#EEF4FF] font-medium text-[#165DFF]'
                  : 'text-[#454D5F] hover:bg-[#F2F3F5] hover:text-[#111827]'
              }`}
            >
              <Settings className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Settings</span>
            </button>
            <div className="flex items-center gap-2 rounded-full border border-[#E5E6EB] bg-white px-2.5 py-1 text-[11px] font-medium text-[#15803D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
              <span>Connected</span>
            </div>
          </div>
        </aside>

        {/* Active Right Canvas Area */}
        <div className="flex min-h-0 min-w-0 flex-col bg-white">
          {/* SCREEN 1: HOME WORKSPACE */}
          {screen === 'home' && (
            <div className="flex flex-1 flex-col items-center justify-center px-5 py-6 sm:px-8">
              <div className="w-full max-w-xl text-center">
                <div className="inline-flex items-center gap-2 text-[12px] font-medium text-[#454D5F]">
                  <KrythLogo className="h-4 w-4" width={16} height={16} />
                  <span>KRYTH workspace</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.025em] text-[#111827] sm:text-[28px]">
                  What should we build?
                </h3>
                <p className="mt-1.5 text-[12px] text-[#6B7280]">
                  Give KRYTH a task. It reads your workspace, plans the work and shows every step.
                </p>

                {/* Real Composer Shell */}
                <div className="mt-7 rounded-[12px] border border-[#E5E6EB] bg-white p-3 text-left shadow-[0_6px_20px_-8px_rgba(17,24,39,0.08)]">
                  <input
                    type="text"
                    readOnly={!interactive}
                    aria-label="Workspace prompt composer"
                    value={composerText}
                    onChange={(e) => setComposerText(e.target.value)}
                    placeholder="Describe a task, ask a question, or @ a file..."
                    className="w-full bg-transparent px-1 pb-4 text-[12px] text-[#111827] placeholder:text-[#6B7280] focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2 text-[11px] text-[#454D5F]">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-md hover:bg-[#F2F3F5]">
                        <Paperclip className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-md hover:bg-[#F2F3F5]">
                        <AtSign className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span translate="no" className="rounded-full bg-[#F2F3F5] px-2.5 py-0.5 font-mono text-[11px] text-[#111827]">
                        kryth
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="hidden rounded-full border border-[#E5E6EB] px-2.5 py-0.5 text-[11px] text-[#454D5F] sm:inline-flex items-center gap-1">
                        <span>local · model</span>
                        <ChevronDown className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <button
                        type="button"
                        disabled={!interactive}
                        aria-label="Submit workspace prompt"
                        onClick={() => navClick('execution')}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#165DFF] text-white transition-colors hover:bg-[#0E4FD8]"
                      >
                        <ArrowUp className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4 Starter Cards */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
                  {STARTER_CARDS.map((card) => (
                    <button
                      key={card.title}
                      type="button"
                      disabled={!interactive}
                      onClick={() => {
                        setComposerText(card.desc);
                        navClick(card.target);
                      }}
                      className="group rounded-[8px] border border-[#E5E6EB] bg-white p-3 transition-colors hover:border-[#D0D4DC] hover:bg-[#F9FAFB]"
                    >
                      <div className="flex items-center justify-between text-[12px] font-medium text-[#111827]">
                        <span>{card.title}</span>
                        <ArrowUpRight className="h-3 w-3 text-[#6B7280] group-hover:text-[#165DFF]" aria-hidden="true" />
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#6B7280]">
                        {card.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 2: TASK EXECUTION + LIVE RIGHT DIFF / TERMINAL PANEL */}
          {screen === 'execution' && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#E5E6EB] px-4 text-[12px]">
                <div className="flex min-w-0 items-center gap-1.5 text-[#454D5F]">
                  <Folder className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span translate="no" className="font-medium text-[#111827]">express-api</span>
                  <span aria-hidden="true">›</span>
                  <span className="truncate">Add signed session auth and verify tests</span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-medium text-[#165DFF]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#165DFF]" aria-hidden="true" />
                  <span>Code &amp; Diff</span>
                </span>
              </div>

              <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1fr_340px]">
                {/* Conversation Stream */}
                <div className="kryth-scroll flex min-h-0 flex-col justify-between overflow-y-auto border-b border-[#E5E6EB] p-4 lg:border-b-0 lg:border-r">
                  <div className="space-y-3">
                    <div className="ml-auto max-w-sm rounded-[10px] border border-[#E5E6EB] bg-[#F9FAFB] px-3 py-2 text-[12px] text-[#111827]">
                      Add signed session authentication and run the auth test suite.
                    </div>

                    <div className="rounded-[8px] border border-[#E5E6EB] bg-[#F9FAFB] px-3 py-1.5 text-[11px] text-[#6B7280]">
                      ▸ Thought for 8.4s · 3 ops
                    </div>

                    <div className="space-y-1.5">
                      {AGENT_STEPS.map((step, idx) => {
                        const open = expandedStep === step.id;
                        const done = step.status === 'completed' || approvalState === 'approved';
                        return (
                          <div key={step.id} className="rounded-[8px] border border-[#E5E6EB] bg-white">
                            <button
                              type="button"
                              disabled={!interactive}
                              aria-expanded={open}
                              onClick={() => {
                                setExpandedStep(open ? '' : step.id);
                                if (step.targetFile) setSelectedFilePath(step.targetFile);
                              }}
                              className="flex min-h-8 w-full items-center gap-2 px-2.5 py-1.5 text-left text-[11px] hover:bg-[#F9FAFB]"
                            >
                              {done ? (
                                <Check className="h-3.5 w-3.5 shrink-0 text-[#15803D]" strokeWidth={2} aria-hidden="true" />
                              ) : (
                                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#B45309]" strokeWidth={1.75} aria-hidden="true" />
                              )}
                              <span className="font-mono text-[#6B7280]">0{idx + 1}</span>
                              <span className="font-medium text-[#111827]">{step.phase}</span>
                              <span translate="no" className="min-w-0 flex-1 truncate font-mono text-[#6B7280]">
                                {step.tool}
                              </span>
                              {open ? (
                                <ChevronDown className="h-3 w-3 shrink-0 text-[#6B7280]" aria-hidden="true" />
                              ) : (
                                <ChevronRight className="h-3 w-3 shrink-0 text-[#6B7280]" aria-hidden="true" />
                              )}
                            </button>
                            {open && (
                              <div className="border-t border-[#E5E6EB] bg-[#F9FAFB] px-3 py-2 text-[11px] leading-relaxed text-[#454D5F]">
                                {step.detail}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {WORKSPACE_FILES.map((file) => {
                        const selected = file.path === activeFile.path;
                        return (
                          <button
                            key={file.path}
                            type="button"
                            disabled={!interactive}
                            onClick={() => {
                              setSelectedFilePath(file.path);
                              setRightTab('diff');
                            }}
                            className={`rounded-[6px] border px-2 py-1 font-mono text-[11px] ${
                              selected
                                ? 'border-[#C7D8FF] bg-[#EEF4FF] text-[#165DFF]'
                                : 'border-[#E5E6EB] bg-[#F9FAFB] text-[#454D5F]'
                            }`}
                          >
                            {file.name} <span className="text-[#15803D]">+{file.additions}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Interactive Approval Gate */}
                  <div className="mt-4 rounded-[8px] border border-[#F5D69B] bg-[#FFFBEB] p-3">
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#111827]">
                      <span>Command approval · npx vitest run tests/auth.test.ts</span>
                      <span className="font-mono text-[#B45309]">
                        {approvalState === 'pending' ? 'Pending' : approvalState === 'approved' ? 'Passed' : 'Denied'}
                      </span>
                    </div>
                    <div className="mt-2 flex gap-2">
                      {approvalState === 'pending' ? (
                        <>
                          <button
                            type="button"
                            disabled={!interactive}
                            onClick={() => {
                              setApprovalState('approved');
                              setRightTab('terminal');
                            }}
                            className="flex-1 rounded-[6px] bg-[#165DFF] py-1.5 text-[11px] font-medium text-white hover:bg-[#0E4FD8]"
                          >
                            Approve &amp; run
                          </button>
                          <button
                            type="button"
                            disabled={!interactive}
                            onClick={() => {
                              setApprovalState('denied');
                              setRightTab('terminal');
                            }}
                            className="flex-1 rounded-[6px] border border-[#E5E6EB] bg-white py-1.5 text-[11px] font-medium text-[#111827] hover:bg-[#F2F3F5]"
                          >
                            Deny
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={!interactive}
                          onClick={() => setApprovalState('pending')}
                          className="w-full rounded-[6px] border border-[#E5E6EB] bg-white py-1.5 text-[11px] font-medium text-[#111827] hover:bg-[#F2F3F5]"
                        >
                          Reset approval gate
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Dynamic Panel: Diff / ConPTY */}
                <div className="flex min-h-0 flex-col bg-white">
                  <div className="flex items-center justify-between border-b border-[#E5E6EB] bg-[#F9FAFB] px-3 py-1.5">
                    <div role="tablist" aria-label="Right inspection panel" className="flex gap-1">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={rightTab === 'diff'}
                        disabled={!interactive}
                        onClick={() => setRightTab('diff')}
                        onKeyDown={handleRightTabKey}
                        className={`rounded-[6px] px-2 py-1 text-[11px] font-medium ${
                          rightTab === 'diff' ? 'bg-white text-[#165DFF] shadow-xs' : 'text-[#454D5F]'
                        }`}
                      >
                        Diff
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={rightTab === 'terminal'}
                        disabled={!interactive}
                        onClick={() => setRightTab('terminal')}
                        onKeyDown={handleRightTabKey}
                        className={`rounded-[6px] px-2 py-1 text-[11px] font-medium ${
                          rightTab === 'terminal' ? 'bg-white text-[#165DFF] shadow-xs' : 'text-[#454D5F]'
                        }`}
                      >
                        Terminal
                      </button>
                    </div>
                    <span translate="no" className="font-mono text-[11px] text-[#6B7280]">{activeFile.name}</span>
                  </div>

                  <div className="kryth-scroll flex-1 overflow-auto p-3 font-mono text-[11px] leading-5">
                    {rightTab === 'diff' ? (
                      <div className="overflow-x-auto rounded-[6px] border border-[#E5E6EB] bg-white">
                        {activeFile.diffLines.map((line, i) => (
                          <div
                            key={i}
                            className={`flex whitespace-pre px-2 ${
                              line.type === 'remove'
                                ? 'bg-[#FEF2F2] text-[#B91C1C]'
                                : line.type === 'add'
                                  ? 'bg-[#F0FDF4] text-[#15803D]'
                                  : 'text-[#454D5F]'
                            }`}
                          >
                            <span className="w-6 shrink-0 pr-2 text-right text-[#6B7280]">
                              {line.newLine ?? line.oldLine ?? ''}
                            </span>
                            <span className="w-3 shrink-0">
                              {line.type === 'remove' ? '-' : line.type === 'add' ? '+' : ' '}
                            </span>
                            <span>{line.content || ' '}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="mb-2 flex items-center gap-1.5 text-[#111827]">
                          <TerminalIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="font-sans font-medium">ConPTY session</span>
                        </div>
                        {approvalState === 'approved' ? (
                          TERMINAL_LOGS.map((l, idx) => (
                            <div
                              key={idx}
                              className={
                                l.tone === 'success'
                                  ? 'text-[#15803D]'
                                  : l.tone === 'muted'
                                    ? 'text-[#6B7280]'
                                    : 'text-[#111827]'
                              }
                            >
                              {l.text}
                            </div>
                          ))
                        ) : (
                          <div className="rounded-[6px] border border-[#E5E6EB] bg-[#F9FAFB] p-2.5 text-[#454D5F]">
                            {approvalState === 'denied'
                              ? 'Command cancelled before execution.'
                              : '$ npx vitest run tests/auth.test.ts (awaiting approval)'}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 3: SIDE-BY-SIDE WEBVIEW2 WITH ASK KRYTH PICKER */}
          {screen === 'browser' && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1fr_1.15fr]">
                {/* Conversation Pane */}
                <div className="flex flex-col justify-between border-b border-[#E5E6EB] p-4 lg:border-b-0 lg:border-r">
                  <div className="space-y-3 text-[12px]">
                    <div className="rounded-[8px] border border-[#E5E6EB] bg-[#F9FAFB] px-3 py-2 text-[#111827]">
                      Inspect http://localhost:3000/api/projects inside the side-by-side browser tab.
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[#15803D]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Opened child WebView2 panel · Read DOM accessibility tree</span>
                    </div>
                    {pickedElement && (
                      <div className="rounded-[8px] border border-[#C7D8FF] bg-[#EEF4FF] px-3 py-2 font-mono text-[11px] text-[#165DFF]">
                        Attached via Ask KRYTH: {pickedElement}
                      </div>
                    )}
                  </div>
                  <div className="mt-4 rounded-[10px] border border-[#E5E6EB] bg-white px-3 py-2 text-[11px] text-[#6B7280]">
                    Ask anything, @ to mention files, or click Ask KRYTH in the browser bar...
                  </div>
                </div>

                {/* Embedded WebView2 Tab Pane */}
                <div className="flex flex-col bg-white">
                  <div className="flex items-center gap-1.5 border-b border-[#E5E6EB] bg-[#F9FAFB] px-3 py-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#E5E6EB] bg-white px-2.5 py-1 font-medium text-[#111827]">
                      <Globe className="h-3 w-3 text-[#165DFF]" aria-hidden="true" />
                      <span>Local API Preview</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 border-b border-[#E5E6EB] px-3 py-2 text-[11px]">
                    <ArrowLeft className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
                    <ArrowRight className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
                    <RefreshCw className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
                    <button
                      type="button"
                      disabled={!interactive}
                      onClick={() => setPickerArmed((prev) => !prev)}
                      className={`inline-flex items-center gap-1 rounded-[6px] border px-2 py-1 font-medium transition-colors ${
                        pickerArmed
                          ? 'border-[#165DFF] bg-[#165DFF] text-white'
                          : 'border-[#E5E6EB] bg-white text-[#111827] hover:bg-[#F2F3F5]'
                      }`}
                    >
                      <Crosshair className="h-3 w-3" aria-hidden="true" />
                      <span>Ask KRYTH</span>
                    </button>
                    <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-[6px] border border-[#C7D8FF] bg-white px-2.5 py-1 font-mono text-[11px] text-[#111827]">
                      <Lock className="h-3 w-3 shrink-0 text-[#6B7280]" aria-hidden="true" />
                      <span translate="no" className="truncate">http://localhost:3000/api/projects</span>
                    </div>
                  </div>
                  <div className="flex-1 p-5">
                    <div
                      onClick={() => {
                        if (pickerArmed && interactive) {
                          setPickedElement('pre#json-response (HTTP status payload)');
                          setPickerArmed(false);
                        }
                      }}
                      className={`rounded-[8px] border p-4 transition-colors ${
                        pickerArmed ? 'cursor-crosshair border-[#165DFF] bg-[#EEF4FF]/40' : 'border-[#E5E6EB] bg-[#F9FAFB]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-medium text-[#111827]">Endpoint check</span>
                        <button
                          type="button"
                          disabled={!interactive}
                          onClick={(e) => {
                            e.stopPropagation();
                            setBrowserAuth((prev) => !prev);
                          }}
                          className="rounded-[6px] bg-[#165DFF] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#0E4FD8]"
                        >
                          {browserAuth ? 'Sign out' : 'Sign in session'}
                        </button>
                      </div>
                      <pre className="mt-3 overflow-x-auto rounded-[6px] border border-[#E5E6EB] bg-white p-3 font-mono text-[11px] text-[#111827]">
                        {browserAuth
                          ? JSON.stringify({ status: 200, projects: ['kryth', 'express-api'] }, null, 2)
                          : JSON.stringify({ status: 401, error: 'Authentication required' }, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 4: MEMORY & SHADOW-GIT CHECKPOINTS */}
          {screen === 'memory' && (
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#111827]">
                    Memory &amp; Shadow-Git Checkpoints
                  </h3>
                  <p className="mt-0.5 text-[12px] text-[#6B7280]">
                    SQLite FTS5 long-term memory store and non-destructive Shadow-Git workspace snapshots.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#E5E6EB] px-2.5 py-1 text-[11px] font-medium text-[#111827]">
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  <span>Refresh</span>
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Persistent Memory Card */}
                <div className="rounded-[8px] border border-[#E5E6EB] bg-white p-4">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[#111827]">
                    <Database className="h-4 w-4 text-[#165DFF]" aria-hidden="true" />
                    <span>Persistent Memory ({filteredMemories.length})</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      readOnly={!interactive}
                      aria-label="Full-text search memory"
                      value={memoryQuery}
                      onChange={(e) => setMemoryQuery(e.target.value)}
                      placeholder="Full-text search memory..."
                      className="flex-1 rounded-[6px] border border-[#E5E6EB] bg-[#F2F3F5] px-2.5 py-1.5 text-[12px] text-[#111827] placeholder:text-[#6B7280]"
                    />
                  </div>
                  <div className="mt-3 divide-y divide-[#E5E6EB]">
                    {filteredMemories.map((mem) => (
                      <div key={mem.id} className="py-2.5 text-[12px]">
                        <span className="font-mono text-[11px] font-medium text-[#165DFF]">@{mem.key}</span>
                        <p className="mt-0.5 text-[#454D5F]">{mem.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shadow-Git Checkpoints Card */}
                <div className="rounded-[8px] border border-[#E5E6EB] bg-white p-4">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[#111827]">
                    <RotateCcw className="h-4 w-4 text-[#165DFF]" aria-hidden="true" />
                    <span>Shadow-Git Checkpoints ({snapshots.length})</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#6B7280]">
                    Snapshots capture the workspace in Shadow-Git. Rewind restores conversation and files.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      readOnly={!interactive}
                      aria-label="Checkpoint label"
                      value={snapshotLabel}
                      onChange={(e) => setSnapshotLabel(e.target.value)}
                      placeholder="Optional checkpoint label..."
                      className="flex-1 rounded-[6px] border border-[#E5E6EB] bg-[#F2F3F5] px-2.5 py-1.5 text-[12px] text-[#111827] placeholder:text-[#6B7280]"
                    />
                    <button
                      type="button"
                      disabled={!interactive}
                      onClick={addSnapshot}
                      className="shrink-0 rounded-[6px] border border-[#E5E6EB] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#111827] hover:bg-[#F2F3F5]"
                    >
                      Save Snapshot
                    </button>
                  </div>
                  <div className="mt-3 divide-y divide-[#E5E6EB]">
                    {snapshots.map((snap) => (
                      <div key={snap.id} className="flex items-center justify-between gap-2 py-2.5">
                        <div>
                          <div className="text-[12px] font-medium text-[#111827]">{snap.label}</div>
                          <div className="font-mono text-[11px] text-[#6B7280]">
                            {snap.id} · {snap.timestamp}
                          </div>
                        </div>
                        <div className="flex gap-1.5 text-[11px]">
                          <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#E5E6EB] px-2 py-1 text-[#111827]">
                            <FileDiff className="h-3 w-3" aria-hidden="true" />
                            <span>Diff</span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 5: SKILLS & PLUGINS */}
          {screen === 'skills' && (
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex items-center gap-3 border-b border-[#E5E6EB] pb-3 text-[12px]">
                <button
                  type="button"
                  disabled={!interactive}
                  onClick={() => setSkillsTab('skills')}
                  className={`rounded-[6px] px-2.5 py-1 font-medium ${
                    skillsTab === 'skills' ? 'bg-[#F2F3F5] text-[#111827]' : 'text-[#454D5F]'
                  }`}
                >
                  Skills
                </button>
                <button
                  type="button"
                  disabled={!interactive}
                  onClick={() => setSkillsTab('mcp')}
                  className={`rounded-[6px] px-2.5 py-1 font-medium ${
                    skillsTab === 'mcp' ? 'bg-[#F2F3F5] text-[#111827]' : 'text-[#454D5F]'
                  }`}
                >
                  MCP Servers
                </button>
              </div>

              <div className="mt-4">
                <h3 className="font-display text-lg font-semibold text-[#111827]">
                  {skillsTab === 'skills' ? 'Skills' : 'MCP Servers'}
                </h3>
                <p className="mt-0.5 text-[12px] text-[#6B7280]">
                  {skillsTab === 'skills'
                    ? 'Workspace, global and built-in agent skills managed by kryth-bridge.'
                    : 'Local stdio, SSE and Streamable HTTP Model Context Protocol integrations.'}
                </p>

                <div className="mt-4 divide-y divide-[#E5E6EB] border-y border-[#E5E6EB]">
                  {skillsTab === 'skills' ? (
                    skills.map((skill) => (
                      <div key={skill.id} className="flex items-center justify-between gap-4 py-2.5">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[12px] font-medium text-[#111827]">
                            <span translate="no">{skill.id}</span>
                            <span className="rounded bg-[#F2F3F5] px-1.5 py-0.5 font-mono text-[10px] text-[#6B7280]">
                              {skill.scope}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-[#6B7280]">{skill.desc}</p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={skill.enabled}
                          aria-label={`Toggle ${skill.id}`}
                          disabled={!interactive}
                          onClick={() => toggleSkill(skill.id)}
                          className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                            skill.enabled ? 'bg-[#165DFF]' : 'bg-[#D0D4DC]'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                              skill.enabled ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="py-4 text-[12px] text-[#454D5F]">
                      Configure local stdio or HTTP MCP servers to expose project-specific tools directly inside ToolRegistry.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 6: SETTINGS */}
          {screen === 'settings' && (
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#111827]">KRYTH Settings</h3>
                  <p className="mt-0.5 text-[12px] text-[#6B7280]">
                    Model providers and keys, agent behavior, and runtime diagnostics.
                  </p>
                </div>
                <span className="rounded-full bg-[#F0FDF4] px-2.5 py-1 text-[11px] font-medium text-[#15803D]">
                  ● Bridge connected
                </span>
              </div>

              <div className="mt-4 flex gap-2 border-b border-[#E5E6EB] pb-2 text-[12px]">
                {(['general', 'models', 'agent'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    disabled={!interactive}
                    onClick={() => setSettingsTab(tab)}
                    className={`rounded-[6px] px-2.5 py-1 capitalize ${
                      settingsTab === tab ? 'bg-[#EEF4FF] font-medium text-[#165DFF]' : 'text-[#454D5F]'
                    }`}
                  >
                    {tab === 'models' ? 'Models & Keys' : tab}
                  </button>
                ))}
              </div>

              <div className="mt-5 rounded-[8px] border border-[#E5E6EB] bg-white p-4 text-[12px]">
                {settingsTab === 'general' && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 font-semibold text-[#111827]">
                      <HardDrive className="h-4 w-4 text-[#165DFF]" aria-hidden="true" />
                      <span>Workspace &amp; Startup</span>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#6B7280]">Current workspace</div>
                      <div translate="no" className="mt-1 rounded-[6px] border border-[#E5E6EB] bg-[#F2F3F5] px-3 py-1.5 font-mono text-[11px] text-[#111827]">
                        C:\Users\navadeep\Documents\projects\kryth
                      </div>
                    </div>
                    <div>
                      <label htmlFor="kryth-startup-select" className="block text-[11px] text-[#6B7280]">
                        On startup
                      </label>
                      <select
                        id="kryth-startup-select"
                        disabled={!interactive}
                        value={startupOption}
                        onChange={(e) => setStartupOption(e.target.value)}
                        className="mt-1 rounded-[6px] border border-[#E5E6EB] bg-white px-2.5 py-1.5 text-[12px] text-[#111827]"
                      >
                        <option>Restore the previous workspace</option>
                        <option>Start on clean home composer</option>
                      </select>
                    </div>
                  </div>
                )}

                {settingsTab === 'models' && (
                  <div className="space-y-3">
                    <div className="font-semibold text-[#111827]">Windows Credential Manager</div>
                    <p className="text-[11px] text-[#454D5F]">
                      API keys stay encrypted in your local Windows keyring and are redacted from bridge logs. Supports OpenAI, Anthropic, Gemini, NVIDIA NIM, OpenRouter, Groq, DeepSeek, Mistral, Ollama, and LM Studio.
                    </p>
                  </div>
                )}

                {settingsTab === 'agent' && (
                  <div className="space-y-3">
                    <div className="font-semibold text-[#111827]">Default execution policy</div>
                    <p className="text-[11px] text-[#454D5F]">
                      Starts in Code &amp; Diff mode so multi-file edits stage in the right panel while terminal commands pause for approval.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
