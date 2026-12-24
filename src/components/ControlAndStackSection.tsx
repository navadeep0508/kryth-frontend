import { useState, type KeyboardEvent } from 'react';
import { Layers, List } from 'lucide-react';
import { SectionHeading } from './SectionHeading';
import { SpatialCard3D } from './SpatialCard3D';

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
    tier: 'L6',
    name: 'React 19 desktop UI',
    location: 'apps/desktop/src',
    detail: 'Light-only workspace, Zustand state store, compact 3-layer tool pills, line-numbered diffs, and dynamic right panel.',
  },
  {
    id: 'tauri',
    tier: 'L5',
    name: 'Tauri 2 + Rust shell',
    location: 'apps/desktop/src-tauri',
    detail: 'Native Windows windowing, deny-by-default capabilities, ConPTY terminal supervision, and child WebView2 surface bounds.',
  },
  {
    id: 'bridge',
    tier: 'L4',
    name: 'kryth-bridge Python runtime',
    location: 'kryth/bridge',
    detail: 'Headless sidecar over token-authenticated loopback WebSocket (protocol 1.0) gating composer readiness on Connected.',
  },
  {
    id: 'safety',
    tier: 'L3',
    name: 'ToolRegistry & safety gates',
    location: 'tools/ + safety/',
    detail: 'Enforces canonical workspace bounds, blocks duplicate failed tool calls (RETRY_BLOCKED), and gates approvals.',
  },
  {
    id: 'webview',
    tier: 'L2',
    name: 'WebView2 + ConPTY',
    location: 'Embedded native panes',
    detail: 'Multi-tab Edge WebView2 browser with Ask KRYTH element picker alongside @xterm/xterm ConPTY shell sessions.',
  },
  {
    id: 'persistence',
    tier: 'L1',
    name: 'Memory & Shadow-Git',
    location: 'Local storage',
    detail: 'Stores SQLite FTS5 memories, session transcripts, Windows keyring secrets, and Shadow-Git workspace snapshots.',
  },
] as const;

export function ControlAndStackSection() {
  const [modeId, setModeId] = useState<ExecutionModeId>('accept-edits');
  const [syncConflict, setSyncConflict] = useState(false);
  const [selectedLayerId, setSelectedLayerId] = useState<string>('ui');
  const [stackView, setStackView] = useState<'exploded' | 'ledger'>('exploded');

  const activeMode = EXECUTION_MODES.find((m) => m.id === modeId) ?? EXECUTION_MODES[2];
  const selectedLayer = ARCH_LAYERS.find((l) => l.id === selectedLayerId) ?? ARCH_LAYERS[0];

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
      className="border-b border-[rgba(15,19,26,0.08)] bg-white px-6 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-36"
    >
      <div className="mx-auto max-w-7xl space-y-20">
        <SectionHeading
          label="Control, safety, and architecture"
          title="Strict workspace boundaries and a native six-layer stack"
          description="Set how much autonomy KRYTH has per task, verify files against disk before patching, and inspect every architectural plane running locally on Windows."
        />

        {/* Execution Mode Matrix + Safe-Save Check */}
        <SpatialCard3D maxTiltDeg={2} className="studio-window grid grid-cols-1 divide-y divide-[rgba(15,19,26,0.08)] overflow-hidden rounded-2xl lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          <div className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <h3 className="font-display text-lg font-medium text-[#0F131A]">Execution modes</h3>
              <div
                role="tablist"
                aria-label="Execution mode policy"
                className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[rgba(15,19,26,0.08)] bg-[#F5F6FA] p-1"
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
                      className={`min-h-8 rounded-lg px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                        selected ? 'bg-[#165DFF] text-white' : 'text-[#475061] hover:text-[#0F131A]'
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
              className="mt-6 space-y-5"
            >
              <p className="text-sm leading-relaxed text-[#475061]">{activeMode.description}</p>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { k: 'Read files', v: activeMode.read },
                  { k: 'Write files', v: activeMode.write },
                  { k: 'WebView2', v: activeMode.browser },
                  { k: 'Shell', v: activeMode.shell },
                ].map((cell) => (
                  <div key={cell.k} className="rounded-xl border border-[rgba(15,19,26,0.08)] bg-[#F5F6FA] px-3.5 py-3">
                    <dt className="text-xs text-[#5C6678]">{cell.k}</dt>
                    <dd className="mt-1 font-mono text-xs font-medium text-[#0F131A]">{cell.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 bg-[#FAFBFD] p-6 sm:p-8 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-medium text-[#0F131A]">Safe-save disk check</h3>
              <div className="inline-flex rounded-xl border border-[rgba(15,19,26,0.08)] bg-white p-1">
                <button
                  type="button"
                  aria-pressed={!syncConflict}
                  onClick={() => setSyncConflict(false)}
                  className={`min-h-8 rounded-lg px-3 text-xs font-medium transition-colors duration-150 ${
                    !syncConflict ? 'bg-[#165DFF] text-white' : 'text-[#475061] hover:text-[#0F131A]'
                  }`}
                >
                  Clean
                </button>
                <button
                  type="button"
                  aria-pressed={syncConflict}
                  onClick={() => setSyncConflict(true)}
                  className={`min-h-8 rounded-lg px-3 text-xs font-medium transition-colors duration-150 ${
                    syncConflict ? 'bg-[#165DFF] text-white' : 'text-[#475061] hover:text-[#0F131A]'
                  }`}
                >
                  Conflict
                </button>
              </div>
            </div>

            <div aria-live="polite" className="space-y-2.5 rounded-xl border border-[rgba(15,19,26,0.08)] bg-white p-4 font-mono text-xs">
              <div className="flex items-center justify-between gap-2 text-[#5C6678]">
                <span translate="no" className="min-w-0 truncate">src/middleware/auth.ts</span>
                <span className={`shrink-0 whitespace-nowrap font-medium ${syncConflict ? 'text-[#B91C1C]' : 'text-[#15803D]'}`}>
                  {syncConflict ? 'Hash mismatch' : 'Hash verified'}
                </span>
              </div>
              <div className="text-[#475061]">
                {syncConflict
                  ? 'Expected base_sha 9f4c21a0, found 3b1e88c2 on disk.'
                  : 'Disk matches base_sha 9f4c21a0 — safe to apply patch.'}
              </div>
              <div className="border-t border-[rgba(15,19,26,0.08)] pt-2.5 font-sans text-xs text-[#0F131A]">
                {syncConflict
                  ? 'Write paused automatically so your unsaved local edits stay intact.'
                  : 'Saved with automatic Shadow-Git checkpoint.'}
              </div>
            </div>
          </div>
        </SpatialCard3D>

        {/* Interactive Exploded 3D Six-Layer Stack + Inspector */}
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(15,19,26,0.08)] pb-5">
            <div>
              <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#0F131A]">
                Six-layer Windows stack
              </h3>
              <p className="mt-1 text-sm text-[#475061]">
                Select any architectural layer in 3D space to inspect its runtime boundary and location.
              </p>
            </div>
            <div
              role="tablist"
              aria-label="Architecture layout mode"
              className="inline-flex items-center gap-1 rounded-xl border border-[rgba(15,19,26,0.08)] bg-[#F5F6FA] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={stackView === 'exploded'}
                onClick={() => setStackView('exploded')}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                  stackView === 'exploded' ? 'bg-white text-[#0F131A] shadow-xs' : 'text-[#475061] hover:text-[#0F131A]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>3D Exploded</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={stackView === 'ledger'}
                onClick={() => setStackView('ledger')}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                  stackView === 'ledger' ? 'bg-white text-[#0F131A] shadow-xs' : 'text-[#475061] hover:text-[#0F131A]'
                }`}
              >
                <List className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>List</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {stackView === 'exploded' ? (
              /* Interactive Isometric 3D Architectural Staircase Stack Stage */
              <div className="relative flex min-h-[450px] items-center justify-center overflow-hidden rounded-2xl border border-[rgba(15,19,26,0.08)] bg-[#F5F6FA] p-4 sm:min-h-[540px] sm:p-8 lg:col-span-7">
                <div
                  style={{ perspective: '1400px' }}
                  className="relative flex h-[390px] w-full max-w-[460px] items-center justify-center sm:h-[460px]"
                >
                  {/* Base datum grid shadow plane */}
                  <div
                    aria-hidden="true"
                    style={{
                      transform: 'translateY(146px) rotateX(54deg) rotateZ(-24deg)',
                    }}
                    className="pointer-events-none absolute h-28 w-56 rounded-2xl border border-dashed border-[rgba(15,19,26,0.14)] bg-[#ECEFF4]/70 sm:h-32 sm:w-80"
                  />

                  {/* 6 Suspended Isometric Architectural Planes — strict ascending z-order so every top strip stays exposed and clickable */}
                  {ARCH_LAYERS.map((layer, idx) => {
                    const active = layer.id === selectedLayerId;
                    const yOffset = (idx - 2.5) * 46;
                    const popX = active ? 18 : 0;

                    return (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => setSelectedLayerId(layer.id)}
                        aria-pressed={active}
                        style={{
                          transform: `translate3d(${popX}px, ${yOffset}px, 0px) rotateX(50deg) rotateZ(-24deg)`,
                          zIndex: 10 + idx,
                        }}
                        className={`absolute flex h-24 w-56 cursor-pointer flex-col justify-between rounded-2xl border px-4 py-2.5 text-left transition-[transform,background-color,border-color,box-shadow] duration-300 sm:h-28 sm:w-80 sm:px-5 sm:py-3 ${
                          active
                            ? 'border-[#165DFF] bg-white shadow-[0_20px_44px_-12px_rgba(22,93,255,0.28)]'
                            : 'border-[rgba(15,19,26,0.14)] bg-white/95 shadow-[0_8px_20px_-10px_rgba(15,19,26,0.10)] hover:border-[rgba(22,93,255,0.45)] hover:bg-white'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span
                            className={`truncate font-mono text-xs font-medium ${
                              active ? 'text-[#124ED8]' : 'text-[#0F131A]'
                            }`}
                          >
                            {layer.tier} · {layer.name}
                          </span>
                        </div>
                        <span className="truncate font-mono text-[11px] text-[#5C6678]">
                          {active ? layer.location : 'Inspect layer'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Clean Keyboard-Friendly Ledger View */
              <div className="divide-y divide-[rgba(15,19,26,0.08)] border-y border-[rgba(15,19,26,0.08)] lg:col-span-7">
                {ARCH_LAYERS.map((layer) => {
                  const isSelected = layer.id === selectedLayerId;
                  return (
                    <div key={layer.id}>
                      <button
                        type="button"
                        aria-expanded={isSelected}
                        onClick={() => setSelectedLayerId(layer.id)}
                        className={`flex min-h-14 w-full items-center justify-between gap-4 px-2 py-3 text-left transition-colors duration-150 ${
                          isSelected ? 'text-[#124ED8]' : 'text-[#0F131A] hover:text-[#124ED8]'
                        }`}
                      >
                        <span className="flex items-center gap-3 text-sm font-medium">
                          <span className="font-mono text-xs text-[#5C6678]">{layer.tier}</span>
                          <span>{layer.name}</span>
                        </span>
                        <span translate="no" className="font-mono text-xs text-[#5C6678]">
                          {layer.location}
                        </span>
                      </button>
                      {isSelected && (
                        <p className="px-2 pb-4 text-sm leading-relaxed text-[#475061]">{layer.detail}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Right Architectural Layer Inspector + Quick Layer Selector + Security Guarantees */}
            <div className="space-y-8 lg:col-span-5">
              <div aria-live="polite" className="studio-sheet rounded-2xl p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-[#124ED8]">
                    Layer {selectedLayer.tier}
                  </span>
                  <span translate="no" className="font-mono text-xs text-[#5C6678]">
                    {selectedLayer.location}
                  </span>
                </div>
                <h4 className="mt-2 font-display text-xl font-medium text-[#0F131A]">{selectedLayer.name}</h4>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475061]">{selectedLayer.detail}</p>

                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[rgba(15,19,26,0.08)] pt-4">
                  {ARCH_LAYERS.map((layer) => {
                    const active = layer.id === selectedLayerId;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => setSelectedLayerId(layer.id)}
                        className={`min-h-8 rounded-lg px-2.5 py-1 font-mono text-xs transition-colors ${
                          active
                            ? 'bg-[#165DFF] text-white'
                            : 'bg-[#F5F6FA] text-[#475061] hover:bg-[#ECEFF4] hover:text-[#0F131A]'
                        }`}
                      >
                        {layer.tier}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="font-display text-lg font-medium text-[#0F131A]">Security, memory, and rewind</h4>
                <dl className="mt-4 divide-y divide-[rgba(15,19,26,0.08)] border-y border-[rgba(15,19,26,0.08)]">
                  {SECURITY_FACTS.map((item) => (
                    <div key={item.title} className="py-3.5">
                      <dt className="text-sm font-medium text-[#0F131A]">{item.title}</dt>
                      <dd className="mt-1 text-xs leading-relaxed text-[#475061]">{item.detail}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
