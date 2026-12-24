import { useState, type KeyboardEvent } from 'react';
import { SectionHeading } from './SectionHeading';

type ExecutionModeId = 'manual' | 'plan' | 'accept-edits' | 'auto';

const EXECUTION_MODES: Array<{
  id: ExecutionModeId;
  label: string;
  description: string;
  read: string;
  write: string;
  browser: string;
  shell: string;
}> = [
  {
    id: 'manual',
    label: 'Manual',
    description: 'Asks explicit confirmation before editing files, running terminal commands, or clicking in WebView2.',
    read: 'Allowed',
    write: 'Ask first',
    browser: 'Ask first',
    shell: 'Ask first',
  },
  {
    id: 'plan',
    label: 'Audit & Verify',
    description: 'Inspects code, audits diffs, and emits structured step plans without mutating files.',
    read: 'Allowed',
    write: 'Blocked',
    browser: 'Read-only',
    shell: 'Blocked',
  },
  {
    id: 'accept-edits',
    label: 'Code & Diff',
    description: 'Stages multi-file patches as diffs in the right panel while pausing for shell approval.',
    read: 'Allowed',
    write: 'Auto-stage diffs',
    browser: 'Active',
    shell: 'Ask first',
  },
  {
    id: 'auto',
    label: 'Autonomous',
    description: 'Chains file edits, WebView2 actions, and tests automatically while still failing closed on outside paths.',
    read: 'Allowed',
    write: 'Allowed',
    browser: 'Active',
    shell: 'Workspace scoped',
  },
];

const SECURITY_FACTS = [
  {
    title: 'Fail-closed workspace boundaries',
    detail:
      'Canonical path resolution blocks ../ traversals, UNC paths, and NTFS junctions or symlinks pointing outside your selected project folder.',
  },
  {
    title: 'Non-destructive Shadow-Git rewind',
    detail:
      'Snapshots capture workspace state before edits so you can inspect diffs or rewind both files and conversation history together.',
  },
  {
    title: 'SQLite FTS5 persistent memory',
    detail:
      'Full-text local memory stores project facts you can search or @-mention directly in the prompt composer.',
  },
  {
    title: 'Windows Credential Manager and zero telemetry',
    detail:
      'API keys are stored in the Windows keyring with log redaction. Prompts go only to your configured provider or local Ollama/LM Studio.',
  },
] as const;

const ARCH_LAYERS = [
  {
    id: 'ui',
    name: 'React 19 desktop UI',
    location: 'apps/desktop/src',
    detail: 'Light-only workspace, Zustand state store, compact 3-layer tool pills, line-numbered diffs, and dynamic right panel.',
  },
  {
    id: 'tauri',
    name: 'Tauri 2 + Rust shell',
    location: 'apps/desktop/src-tauri',
    detail: 'Native Windows windowing, deny-by-default capabilities, ConPTY terminal supervision, and child WebView2 surface bounds.',
  },
  {
    id: 'bridge',
    name: 'kryth-bridge Python runtime',
    location: 'kryth/bridge',
    detail: 'Headless sidecar over token-authenticated loopback WebSocket (protocol 1.0) gating composer readiness on Connected.',
  },
  {
    id: 'safety',
    name: 'ToolRegistry & safety gates',
    location: 'tools/ + safety/',
    detail: 'Enforces canonical workspace bounds, blocks duplicate failed tool calls (RETRY_BLOCKED), and gates approvals.',
  },
  {
    id: 'webview',
    name: 'WebView2 + ConPTY',
    location: 'Embedded native panes',
    detail: 'Multi-tab Edge WebView2 browser with Ask KRYTH element picker alongside @xterm/xterm ConPTY shell sessions.',
  },
  {
    id: 'persistence',
    name: 'Memory & Shadow-Git',
    location: 'Local storage',
    detail: 'Stores SQLite FTS5 memories, session transcripts, Windows keyring secrets, and Shadow-Git workspace snapshots.',
  },
] as const;

export function ControlAndStackSection() {
  const [modeId, setModeId] = useState<ExecutionModeId>('accept-edits');
  const [syncConflict, setSyncConflict] = useState(false);
  const [selectedLayerId, setSelectedLayerId] = useState<string>('ui');

  const activeMode = EXECUTION_MODES.find((m) => m.id === modeId) ?? EXECUTION_MODES[2];

  const handleModeKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % EXECUTION_MODES.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + EXECUTION_MODES.length) % EXECUTION_MODES.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = EXECUTION_MODES.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const target = EXECUTION_MODES[nextIdx];
      setModeId(target.id);
      document.getElementById(`ctrl-mode-${target.id}`)?.focus();
    }
  };

  return (
    <section
      id="security"
      className="border-b border-[rgba(17,19,24,0.08)] bg-white px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      <div className="mx-auto max-w-7xl space-y-14">
        <SectionHeading
          label="Control, safety, and architecture"
          title="Strict workspace boundaries and a native six-layer stack"
          description="Pick how much autonomy KRYTH has per task, verify files on disk before writing, and inspect every subsystem running locally on Windows."
        />

        {/* Interactive Mode Matrix + Safe-Save Check (one unified studio sheet) */}
        <div className="studio-sheet grid grid-cols-1 divide-y divide-[rgba(17,19,24,0.08)] overflow-hidden rounded-2xl lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Execution Mode Selector (7 cols) */}
          <div className="p-6 lg:col-span-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <h3 className="font-display text-lg font-medium text-[#111318]">Execution modes</h3>
              <div
                role="tablist"
                aria-label="Execution mode policy"
                className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[rgba(17,19,24,0.08)] bg-[#F7F8FA] p-1"
              >
                {EXECUTION_MODES.map((m, idx) => {
                  const selected = m.id === modeId;
                  return (
                    <button
                      key={m.id}
                      id={`ctrl-mode-${m.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`ctrl-panel-${m.id}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setModeId(m.id)}
                      onKeyDown={(e) => handleModeKeyDown(e, idx)}
                      className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                        selected ? 'bg-[#165DFF] text-white' : 'text-[#434957] hover:text-[#111318]'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              role="tabpanel"
              id={`ctrl-panel-${activeMode.id}`}
              aria-labelledby={`ctrl-mode-${activeMode.id}`}
              className="mt-5 space-y-4"
            >
              <p className="text-sm leading-relaxed text-[#434957]">{activeMode.description}</p>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { k: 'Read files', v: activeMode.read },
                  { k: 'Write files', v: activeMode.write },
                  { k: 'WebView2', v: activeMode.browser },
                  { k: 'Shell', v: activeMode.shell },
                ].map((cell) => (
                  <div key={cell.k} className="rounded-lg border border-[rgba(17,19,24,0.08)] bg-[#F7F8FA] px-3 py-2.5">
                    <dt className="text-xs text-[#5C6373]">{cell.k}</dt>
                    <dd className="mt-0.5 font-mono text-xs font-medium text-[#111318]">{cell.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Safe-Save Conflict Guard (5 cols) */}
          <div className="flex flex-col justify-between gap-4 bg-[#F9FAFB] p-6 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-medium text-[#111318]">Safe-save disk check</h3>
              <div className="inline-flex rounded-lg border border-[rgba(17,19,24,0.08)] bg-white p-1">
                <button
                  type="button"
                  aria-pressed={!syncConflict}
                  onClick={() => setSyncConflict(false)}
                  className={`min-h-8 rounded-md px-2.5 text-xs font-medium transition-colors duration-150 ${
                    !syncConflict ? 'bg-[#165DFF] text-white' : 'text-[#434957] hover:text-[#111318]'
                  }`}
                >
                  Clean
                </button>
                <button
                  type="button"
                  aria-pressed={syncConflict}
                  onClick={() => setSyncConflict(true)}
                  className={`min-h-8 rounded-md px-2.5 text-xs font-medium transition-colors duration-150 ${
                    syncConflict ? 'bg-[#165DFF] text-white' : 'text-[#434957] hover:text-[#111318]'
                  }`}
                >
                  Conflict
                </button>
              </div>
            </div>

            <div aria-live="polite" className="space-y-2 rounded-lg border border-[rgba(17,19,24,0.08)] bg-white p-4 font-mono text-xs">
              <div className="flex items-center justify-between gap-2 text-[#5C6373]">
                <span translate="no" className="min-w-0 truncate">src/middleware/auth.ts</span>
                <span className={`shrink-0 whitespace-nowrap ${syncConflict ? 'font-medium text-[#B91C1C]' : 'font-medium text-[#15803D]'}`}>
                  {syncConflict ? 'Hash mismatch' : 'Hash verified'}
                </span>
              </div>
              <div className="text-[#434957]">
                {syncConflict
                  ? 'Expected base_sha 9f4c21a0, found 3b1e88c2 on disk.'
                  : 'Disk matches base_sha 9f4c21a0 — safe to apply patch.'}
              </div>
              <div className="border-t border-[rgba(17,19,24,0.08)] pt-2 font-sans text-xs text-[#111318]">
                {syncConflict
                  ? 'Write paused automatically so your unsaved local edits stay intact.'
                  : 'Saved with automatic Shadow-Git checkpoint.'}
              </div>
            </div>
          </div>
        </div>

        {/* Two-Column Swiss Hairline Ledger (Zero Card Grid Spam) */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Ledger: Security, Memory & Rewind */}
          <div className="lg:col-span-6">
            <h3 className="font-display text-xl font-medium text-[#111318]">Security, memory, and rewind</h3>
            <dl className="mt-5 divide-y divide-[rgba(17,19,24,0.08)] border-y border-[rgba(17,19,24,0.08)]">
              {SECURITY_FACTS.map((item) => (
                <div key={item.title} className="py-4">
                  <dt className="text-sm font-medium text-[#111318]">{item.title}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#434957]">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right Ledger: Interactive 6-Layer Native Stack */}
          <div className="lg:col-span-6">
            <h3 className="font-display text-xl font-medium text-[#111318]">Six-layer Windows stack</h3>
            <div className="mt-5 divide-y divide-[rgba(17,19,24,0.08)] border-y border-[rgba(17,19,24,0.08)]">
              {ARCH_LAYERS.map((layer) => {
                const isSelected = layer.id === selectedLayerId;
                return (
                  <div key={layer.id}>
                    <button
                      type="button"
                      aria-expanded={isSelected}
                      onClick={() => setSelectedLayerId(layer.id)}
                      className={`flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left transition-colors duration-150 ${
                        isSelected ? 'text-[#124ED8]' : 'text-[#111318] hover:text-[#124ED8]'
                      }`}
                    >
                      <span className="text-sm font-medium">{layer.name}</span>
                      <span translate="no" className="font-mono text-xs text-[#5C6373]">
                        {layer.location}
                      </span>
                    </button>
                    {isSelected && (
                      <p className="pb-4 text-sm leading-relaxed text-[#434957]">{layer.detail}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
