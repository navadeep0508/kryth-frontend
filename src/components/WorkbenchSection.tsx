import { useState, type KeyboardEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Database,
  FolderOpen,
  Globe,
  ListChecks,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { AGENT_STEPS, TERMINAL_LOGS, WORKSPACE_FILES } from '../data/workspaceData';
import { SectionHeading } from './SectionHeading';
import { SpatialCard3D } from './SpatialCard3D';

type WorkbenchViewMode = 'screenshots' | 'interactive';
type RightPaneTab = 'diff' | 'code' | 'browser' | 'terminal';

const RIGHT_TABS: Array<{ id: RightPaneTab; label: string }> = [
  { id: 'diff', label: 'Diff' },
  { id: 'code', label: 'Source' },
  { id: 'browser', label: 'WebView2' },
  { id: 'terminal', label: 'Terminal' },
];

const GALLERY = [
  {
    id: 'home',
    src: '/screenshots/home-workspace.png',
    title: 'Workspace home',
    caption: 'Calm composer centered over sidebar projects and Saved conversations',
    calloutLabel: 'Loopback bridge',
    calloutValue: 'Connected',
    alt: 'KRYTH desktop application showing the left project sidebar and What should we build prompt composer.',
  },
  {
    id: 'execution',
    src: '/screenshots/task-execution.png',
    title: 'Tool execution stream',
    caption: 'Collapsible reasoning, grouped file reads, and structured summaries',
    calloutLabel: 'Tool activity',
    calloutValue: '3-layer pills',
    alt: 'KRYTH task execution screen showing compact tool pills and completed summary.',
  },
  {
    id: 'browser',
    src: '/screenshots/browser-panel.png',
    title: 'Side-by-side WebView2',
    caption: 'Live browser pane next to chat with Ask KRYTH element picker',
    calloutLabel: 'Panel state',
    calloutValue: 'Dynamic split',
    alt: 'KRYTH desktop window with embedded WebView2 browser open next to conversation.',
  },
  {
    id: 'memory',
    src: '/screenshots/memory-checkpoints.png',
    title: 'Memory & Shadow-Git',
    caption: 'SQLite FTS5 memory search and instant workspace snapshots',
    calloutLabel: 'Rewind engine',
    calloutValue: 'Shadow-Git',
    alt: 'KRYTH Memory and Shadow-Git Checkpoints view.',
  },
  {
    id: 'skills',
    src: '/screenshots/skills.png',
    title: 'Skills & plugins',
    caption: 'Enable workspace, global, and built-in skills per workflow',
    calloutLabel: 'Extensions',
    calloutValue: 'Toggle per task',
    alt: 'KRYTH Skills and Plugins management screen.',
  },
  {
    id: 'settings',
    src: '/screenshots/settings.png',
    title: 'Models & diagnostics',
    caption: 'API keys in Windows Credential Manager and local bridge readiness',
    calloutLabel: 'Keyring',
    calloutValue: 'Zero telemetry',
    alt: 'KRYTH Settings screen showing startup options and connected bridge.',
  },
] as const;

export function WorkbenchSection() {
  const [viewMode, setViewMode] = useState<WorkbenchViewMode>('screenshots');
  const [selectedFilePath, setSelectedFilePath] = useState<string>(WORKSPACE_FILES[0].path);
  const [rightTab, setRightTab] = useState<RightPaneTab>('diff');
  const [expandedStepId, setExpandedStepId] = useState<string>('step-3');
  const [approvalState, setApprovalState] = useState<'pending' | 'approved' | 'denied'>('pending');
  const [browserAuth, setBrowserAuth] = useState<boolean>(false);
  const [galleryIndex, setGalleryIndex] = useState<number>(0);

  const activeFile = WORKSPACE_FILES.find((f) => f.path === selectedFilePath) ?? WORKSPACE_FILES[0];
  const currentShot = GALLERY[galleryIndex];

  const handleSelectFile = (path: string) => {
    setSelectedFilePath(path);
    if (rightTab !== 'diff' && rightTab !== 'code') {
      setRightTab('diff');
    }
  };

  const handleRightTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % RIGHT_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + RIGHT_TABS.length) % RIGHT_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = RIGHT_TABS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const next = RIGHT_TABS[nextIdx];
      setRightTab(next.id);
      document.getElementById(`wb-right-tab-${next.id}`)?.focus();
    }
  };

  const handleGalleryKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % GALLERY.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + GALLERY.length) % GALLERY.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = GALLERY.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      setGalleryIndex(nextIdx);
      document.getElementById(`shot-tab-${GALLERY[nextIdx].id}`)?.focus();
    }
  };

  return (
    <section
      id="workbench"
      className="border-b border-[rgba(15,19,26,0.08)] bg-white px-6 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-36"
    >
      <div className="mx-auto max-w-7xl space-y-12">
        <SectionHeading
          label="The workspace"
          title="One window from prompt to verified diff"
          description="KRYTH stays calm on simple prompts and opens its right panel only when a task stages diffs, runs checks, or opens a live page. Inspect real v0.1.0 captures in 3D or step through the live workbench."
          aside={
            <div
              role="tablist"
              aria-label="Workspace preview mode"
              className="inline-flex items-center gap-1 rounded-xl border border-[rgba(15,19,26,0.1)] bg-[#F5F6FA] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'screenshots'}
                onClick={() => setViewMode('screenshots')}
                className={`min-h-9 rounded-lg px-4 text-xs font-medium transition-colors duration-150 ${
                  viewMode === 'screenshots'
                    ? 'bg-white text-[#0F131A] shadow-[0_1px_2px_rgba(15,19,26,0.08)]'
                    : 'text-[#475061] hover:text-[#0F131A]'
                }`}
              >
                Real v0.1.0 space
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'interactive'}
                onClick={() => setViewMode('interactive')}
                className={`min-h-9 rounded-lg px-4 text-xs font-medium transition-colors duration-150 ${
                  viewMode === 'interactive'
                    ? 'bg-white text-[#0F131A] shadow-[0_1px_2px_rgba(15,19,26,0.08)]'
                    : 'text-[#475061] hover:text-[#0F131A]'
                }`}
              >
                Live workbench demo
              </button>
            </div>
          }
        />

        {viewMode === 'screenshots' ? (
          <div className="space-y-8">
            {/* Spacious 3D pointer-reactive window showcasing real v0.1.0 captures */}
            <SpatialCard3D maxTiltDeg={3.5} className="relative">
              <div
                role="tabpanel"
                id={`shot-panel-${currentShot.id}`}
                aria-labelledby={`shot-tab-${currentShot.id}`}
                className="studio-window relative overflow-hidden rounded-2xl"
              >
                <div className="relative aspect-[16/10] w-full bg-[#FAFBFD]">
                  <img
                    src={currentShot.src}
                    alt={currentShot.alt}
                    width={1920}
                    height={1200}
                    decoding="async"
                    className="h-full w-full object-contain object-top"
                  />
                </div>

                {/* Floating Z-elevated spatial caption strip */}
                <div className="flex flex-col gap-3 border-t border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-sm font-medium text-[#0F131A]">{currentShot.title}</div>
                    <div className="mt-0.5 text-xs text-[#5C6678]">{currentShot.caption}</div>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="inline-flex items-center gap-2 rounded-lg border border-[rgba(15,19,26,0.08)] bg-white px-3 py-1.5 font-mono text-[#475061]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                      <span>{currentShot.calloutLabel}:</span>
                      <strong className="font-medium text-[#0F131A]">{currentShot.calloutValue}</strong>
                    </span>
                    <span className="font-mono tabular-nums text-[#5C6678]">
                      {galleryIndex + 1} / {GALLERY.length}
                    </span>
                  </div>
                </div>
              </div>
            </SpatialCard3D>

            {/* Clean horizontal 6-screen spatial switcher */}
            <div
              role="tablist"
              aria-label="Real KRYTH desktop screens"
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
            >
              {GALLERY.map((shot, idx) => {
                const active = idx === galleryIndex;
                return (
                  <button
                    key={shot.id}
                    id={`shot-tab-${shot.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`shot-panel-${shot.id}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setGalleryIndex(idx)}
                    onKeyDown={(e) => handleGalleryKeyDown(e, idx)}
                    className={`group flex flex-col gap-2.5 rounded-xl border p-2.5 text-left transition-[border-color,background-color,transform] duration-150 ${
                      active
                        ? 'border-[#165DFF] bg-[#EEF3FF]/60 -translate-y-0.5'
                        : 'border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] hover:border-[rgba(15,19,26,0.18)] hover:bg-white'
                    }`}
                  >
                    <span className="relative block aspect-[16/10] w-full overflow-hidden rounded-lg border border-[rgba(15,19,26,0.06)] bg-white">
                      <img
                        src={shot.src}
                        alt=""
                        width={320}
                        height={200}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover object-top"
                      />
                    </span>
                    <span
                      className={`truncate text-xs font-medium ${
                        active ? 'text-[#124ED8]' : 'text-[#0F131A]'
                      }`}
                    >
                      {shot.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Authentic Interactive 3-Column Workbench in 3D Spatial Frame */
          <SpatialCard3D maxTiltDeg={2} className="studio-window overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] px-5 py-3">
              <div className="flex min-w-0 items-center gap-2 text-xs text-[#475061]">
                <span translate="no" className="font-mono font-medium text-[#0F131A]">
                  express-projects-api
                </span>
                <span aria-hidden="true" className="text-[#5C6678]">›</span>
                <span className="truncate text-[#0F131A]">Add session sign-in and verify tests</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(15,19,26,0.08)] bg-white px-2.5 py-1 text-xs text-[#475061]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                  <span>Code &amp; Diff mode</span>
                </span>
                <span className="hidden font-mono text-xs text-[#5C6678] sm:inline">Sample task</span>
              </div>
            </div>

            <div className="grid min-h-[580px] grid-cols-1 lg:grid-cols-[228px_1fr_440px]">
              {/* Left Nav Rail */}
              <aside className="hidden flex-col justify-between border-r border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] p-3.5 lg:flex">
                <div className="space-y-4">
                  <div className="flex h-8 items-center gap-2 rounded-lg border border-[rgba(15,19,26,0.08)] bg-white px-2.5 text-xs font-medium text-[#0F131A]">
                    <Plus className="h-3.5 w-3.5 text-[#5C6678]" strokeWidth={1.75} aria-hidden="true" />
                    <span>New Task</span>
                  </div>

                  <div className="space-y-0.5 text-xs text-[#475061]">
                    <div className="flex h-8 items-center gap-2.5 rounded-lg px-2">
                      <Search className="h-3.5 w-3.5 text-[#5C6678]" strokeWidth={1.75} aria-hidden="true" />
                      <span>Search</span>
                    </div>
                    <div className="flex h-8 items-center gap-2.5 rounded-lg px-2">
                      <Database className="h-3.5 w-3.5 text-[#5C6678]" strokeWidth={1.75} aria-hidden="true" />
                      <span>Memory &amp; Checkpoints</span>
                    </div>
                  </div>

                  <div>
                    <div className="px-2 pb-1 text-xs font-medium text-[#5C6678]">Projects</div>
                    <div className="flex h-8 items-center gap-2 rounded-lg bg-[#EEF3FF] px-2.5 text-xs font-medium text-[#124ED8]">
                      <FolderOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span translate="no" className="truncate">express-projects-api</span>
                    </div>
                  </div>

                  <div>
                    <div className="px-2 pb-1 text-xs font-medium text-[#5C6678]">Changed files</div>
                    <div className="space-y-0.5">
                      {WORKSPACE_FILES.map((file) => {
                        const selected = file.path === activeFile.path;
                        return (
                          <button
                            key={file.path}
                            type="button"
                            onClick={() => handleSelectFile(file.path)}
                            className={`flex h-8 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left font-mono text-xs transition-colors duration-150 ${
                              selected
                                ? 'bg-white font-medium text-[#124ED8] shadow-[0_1px_2px_rgba(15,19,26,0.06)]'
                                : 'text-[#475061] hover:bg-white/80 hover:text-[#0F131A]'
                            }`}
                          >
                            <span translate="no" className="truncate">{file.name}</span>
                            <span className="shrink-0 tabular-nums text-[#15803D]">+{file.additions}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-1 border-t border-[rgba(15,19,26,0.08)] pt-2.5 text-xs text-[#5C6678]">
                  <div className="flex h-8 items-center gap-2 px-2 text-[#475061]">
                    <Settings className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Settings</span>
                  </div>
                  <div className="flex items-center gap-2 px-2 py-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                    <span>Connected</span>
                  </div>
                </div>
              </aside>

              {/* Center Execution Stream */}
              <div className="flex min-w-0 flex-col justify-between border-b border-[rgba(15,19,26,0.08)] bg-white p-5 sm:p-6 lg:border-b-0 lg:border-r">
                <div className="space-y-5">
                  <div className="ml-auto max-w-md rounded-xl border border-[rgba(15,19,26,0.08)] bg-[#F5F6FA] px-4 py-3 text-xs leading-relaxed text-[#0F131A]">
                    Add signed session authentication to express-projects-api and run the auth test suite.
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1 text-xs text-[#5C6678]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#0F131A]">
                        <ListChecks className="h-3.5 w-3.5 text-[#5C6678]" strokeWidth={1.75} aria-hidden="true" />
                        <span>Execution sequence</span>
                      </span>
                      <span className="font-mono tabular-nums">4 steps</span>
                    </div>

                    {AGENT_STEPS.map((step, index) => {
                      const isOpen = expandedStepId === step.id;
                      const isDone = step.status === 'completed' || approvalState === 'approved';
                      return (
                        <div key={step.id} className="rounded-xl border border-[rgba(15,19,26,0.08)] bg-white">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => {
                              setExpandedStepId(isOpen ? '' : step.id);
                              if (step.targetFile) handleSelectFile(step.targetFile);
                            }}
                            className="flex min-h-10 w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs transition-colors duration-150 hover:bg-[#FAFBFD]"
                          >
                            {isDone ? (
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#15803D]" strokeWidth={2} aria-hidden="true" />
                            ) : (
                              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#9A4D09]" strokeWidth={1.75} aria-hidden="true" />
                            )}
                            <span className="font-mono tabular-nums text-[#5C6678]">0{index + 1}</span>
                            <span className="shrink-0 font-medium text-[#0F131A]">{step.phase}</span>
                            <span translate="no" className="min-w-0 flex-1 truncate font-mono text-[#5C6678]">
                              {step.tool}
                            </span>
                            {isOpen ? (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#5C6678]" aria-hidden="true" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#5C6678]" aria-hidden="true" />
                            )}
                          </button>
                          {isOpen && (
                            <div className="border-t border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] px-3.5 py-2.5 text-xs leading-relaxed text-[#475061]">
                              {step.detail}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Mobile file picker */}
                  <div className="flex flex-wrap gap-1.5 lg:hidden">
                    {WORKSPACE_FILES.map((file) => {
                      const selected = file.path === activeFile.path;
                      return (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => handleSelectFile(file.path)}
                          className={`min-h-8 rounded-lg border px-2.5 py-1 font-mono text-xs ${
                            selected
                              ? 'border-[#C7D8FF] bg-[#EEF3FF] text-[#124ED8]'
                              : 'border-[rgba(15,19,26,0.1)] bg-[#F5F6FA] text-[#475061]'
                          }`}
                        >
                          {file.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Approval Gate Banner */}
                <div aria-live="polite" className="mt-6 rounded-xl border border-[#F5D69B] bg-[#FFFBEB] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F131A]">
                      <ShieldAlert className="h-4 w-4 text-[#9A4D09]" strokeWidth={1.75} aria-hidden="true" />
                      <span>Command approval</span>
                    </span>
                    <span className="rounded-md border border-[#F5D69B] bg-white px-2 py-0.5 font-mono text-xs text-[#9A4D09]">
                      {approvalState === 'pending' && 'Awaiting reply'}
                      {approvalState === 'approved' && 'Passed · 2/2'}
                      {approvalState === 'denied' && 'Cancelled'}
                    </span>
                  </div>
                  <div
                    translate="no"
                    className="mt-2.5 rounded-lg border border-[rgba(15,19,26,0.08)] bg-white px-3 py-2 font-mono text-xs text-[#475061]"
                  >
                    $ npx vitest run tests/auth.test.ts
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {approvalState === 'pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setApprovalState('approved');
                            setRightTab('terminal');
                          }}
                          className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#165DFF] px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#0E4FD8]"
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Approve and run</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setApprovalState('denied');
                            setRightTab('terminal');
                          }}
                          className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg border border-[rgba(15,19,26,0.1)] bg-white px-3 text-xs font-medium text-[#0F131A] transition-colors duration-150 hover:bg-[#F5F6FA]"
                        >
                          Deny
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setApprovalState('pending')}
                        className="inline-flex min-h-9 w-full items-center justify-center rounded-lg border border-[rgba(15,19,26,0.1)] bg-white px-3 text-xs font-medium text-[#0F131A] transition-colors duration-150 hover:bg-[#F5F6FA]"
                      >
                        Reset approval sample
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Dynamic Right Panel */}
              <div className="flex min-w-0 flex-col bg-white">
                <div className="flex items-center justify-between gap-2 border-b border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] px-3.5 py-2.5">
                  <div role="tablist" aria-label="Right panel views" className="flex items-center gap-1">
                    {RIGHT_TABS.map((tab, idx) => {
                      const selected = rightTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          id={`wb-right-tab-${tab.id}`}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          aria-controls={`wb-right-panel-${tab.id}`}
                          tabIndex={selected ? 0 : -1}
                          onClick={() => setRightTab(tab.id)}
                          onKeyDown={(e) => handleRightTabKeyDown(e, idx)}
                          className={`min-h-8 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                            selected
                              ? 'bg-white text-[#124ED8] shadow-[0_1px_2px_rgba(15,19,26,0.06)]'
                              : 'text-[#475061] hover:text-[#0F131A]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                  <span translate="no" className="hidden truncate font-mono text-xs text-[#5C6678] sm:inline">
                    {activeFile.name}
                  </span>
                </div>

                <div
                  role="tabpanel"
                  id={`wb-right-panel-${rightTab}`}
                  aria-labelledby={`wb-right-tab-${rightTab}`}
                  className="kryth-scroll max-h-[520px] flex-1 overflow-auto p-3.5"
                >
                  {rightTab === 'diff' && (
                    <div className="space-y-3 font-mono text-xs leading-6">
                      <div className="flex items-center justify-between rounded-lg border border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] px-3 py-2 font-sans text-xs text-[#475061]">
                        <span className="truncate">{activeFile.summary}</span>
                        <span className="ml-2 shrink-0 font-mono tabular-nums">
                          <span className="text-[#15803D]">+{activeFile.additions}</span>{' '}
                          <span className="text-[#B91C1C]">-{activeFile.deletions}</span>
                        </span>
                      </div>
                      <div className="overflow-x-auto rounded-lg border border-[rgba(15,19,26,0.08)] bg-white">
                        {activeFile.diffLines.map((line, idx) => {
                          const rowClass =
                            line.type === 'remove'
                              ? 'bg-[#FEF2F2] text-[#B91C1C]'
                              : line.type === 'add'
                                ? 'bg-[#F0FDF4] text-[#15803D]'
                                : 'text-[#475061]';
                          const sign = line.type === 'remove' ? '-' : line.type === 'add' ? '+' : ' ';
                          return (
                            <div key={idx} className={`flex items-start whitespace-pre px-2 tabular-nums ${rowClass}`}>
                              <span className="w-7 shrink-0 select-none pr-2 text-right text-[#5C6678]">
                                {line.newLine ?? line.oldLine ?? ''}
                              </span>
                              <span className="w-4 shrink-0 select-none">{sign}</span>
                              <span className="pr-3">{line.content || ' '}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {rightTab === 'code' && (
                    <div className="overflow-x-auto rounded-lg border border-[rgba(15,19,26,0.08)] bg-white py-2 font-mono text-xs leading-6">
                      {activeFile.finalCode.map((line, idx) => (
                        <div key={idx} className="flex items-start whitespace-pre px-3 text-[#0F131A] hover:bg-[#FAFBFD]">
                          <span className="w-7 shrink-0 select-none pr-3 text-right tabular-nums text-[#5C6678]">
                            {idx + 1}
                          </span>
                          <span>{line || ' '}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {rightTab === 'browser' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] px-3 py-2 font-mono text-xs">
                        <span className="inline-flex min-w-0 items-center gap-2 text-[#475061]">
                          <Globe className="h-3.5 w-3.5 shrink-0 text-[#124ED8]" strokeWidth={1.75} aria-hidden="true" />
                          <span translate="no" className="truncate">http://localhost:3000/api/projects</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setBrowserAuth((prev) => !prev)}
                          className="min-h-8 shrink-0 rounded-md bg-[#165DFF] px-2.5 py-1 font-sans text-xs font-medium text-white transition-colors duration-150 hover:bg-[#0E4FD8]"
                        >
                          {browserAuth ? 'Sign out' : 'Simulate login'}
                        </button>
                      </div>
                      <div aria-live="polite" className="space-y-2 rounded-lg border border-[rgba(15,19,26,0.08)] p-3 font-mono text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[#5C6678]">HTTP response</span>
                          <span className={`font-medium ${browserAuth ? 'text-[#15803D]' : 'text-[#B91C1C]'}`}>
                            {browserAuth ? '200 OK' : '401 Unauthorized'}
                          </span>
                        </div>
                        <pre className="overflow-x-auto rounded-lg bg-[#F5F6FA] p-3 text-[#0F131A]">
                          {browserAuth
                            ? JSON.stringify({ user: 'dev@kryth.local', projects: ['kryth-core', 'kryth-ui'] }, null, 2)
                            : JSON.stringify({ error: 'Authentication required' }, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}

                  {rightTab === 'terminal' && (
                    <div className="space-y-3 font-mono text-xs">
                      <div className="flex items-center justify-between border-b border-[rgba(15,19,26,0.08)] pb-2 text-[#5C6678]">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#0F131A]">
                          <TerminalIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>ConPTY terminal</span>
                        </span>
                        <span>
                          {approvalState === 'pending' && 'Paused'}
                          {approvalState === 'approved' && 'Exit 0'}
                          {approvalState === 'denied' && 'Denied'}
                        </span>
                      </div>
                      {approvalState === 'approved' ? (
                        <div className="space-y-1">
                          {TERMINAL_LOGS.map((entry, i) => (
                            <div key={i} className="flex items-start gap-2.5">
                              <span className="shrink-0 tabular-nums text-[#5C6678]">{entry.time}</span>
                              <span
                                className={
                                  entry.tone === 'success'
                                    ? 'text-[#15803D]'
                                    : entry.tone === 'muted'
                                      ? 'text-[#5C6678]'
                                      : 'text-[#0F131A]'
                                }
                              >
                                {entry.text}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : approvalState === 'denied' ? (
                        <div className="rounded-lg border border-[#F7C6C6] bg-[#FEF2F2] p-3 text-[#B91C1C]">
                          Command cancelled before execution.
                        </div>
                      ) : (
                        <div className="rounded-lg border border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] p-3 text-[#475061]">
                          <div>$ npx vitest run tests/auth.test.ts</div>
                          <div className="mt-1 text-[#5C6678]">
                            Waiting for your approval in the center stream.
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </SpatialCard3D>
        )}
      </div>
    </section>
  );
}
