import { useState, type KeyboardEvent } from 'react';
import { Layers, List } from 'lucide-react';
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
    detail: 'Blocks ../ traversals, UNC paths, and external NTFS junctions outside your project folder.',
  },
  {
    title: 'Non-destructive Shadow-Git rewind',
    detail: 'Captures workspace snapshots before writes so you can rewind files and conversation together.',
  },
  {
    title: 'Windows Credential Manager + FTS5',
    detail: 'Stores API keys in the Windows keyring with zero telemetry; full-text SQLite local memory.',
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
      className="border-b border-[rgba(13,17,24,0.08)] bg-white px-6 py-28 sm:px-8 sm:py-36 lg:px-12 lg:py-40"
    >
      <div className="mx-auto max-w-7xl space-y-20">
        <SectionHeading
          align="center"
          label="Architecture and safety"
          title="Six native layers with fail-closed local boundaries"
          description="Explore every runtime layer running locally on Windows, configure task autonomy, and verify file state before patches write to disk."
          aside={
            <div
              role="tablist"
              aria-label="Architecture layout mode"
              className="inline-flex items-center gap-1 rounded-full border border-[rgba(13,17,24,0.1)] bg-[#F4F6FA] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={stackView === 'exploded'}
                onClick={() => setStackView('exploded')}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors duration-150 ${
                  stackView === 'exploded' ? 'bg-white text-[#0D1118] shadow-xs' : 'text-[#464F60] hover:text-[#0D1118]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>3D Exploded Stack</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={stackView === 'ledger'}
                onClick={() => setStackView('ledger')}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors duration-150 ${
                  stackView === 'ledger' ? 'bg-white text-[#0D1118] shadow-xs' : 'text-[#464F60] hover:text-[#0D1118]'
                }`}
              >
                <List className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Layer Ledger</span>
              </button>
            </div>
          }
        />

        {/* Part A: Full-Width Panoramic 3D Isometric Architecture Explorer */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Inspector sits on left now so layout rhythm breaks completely from previous site */}
          <div className="space-y-6 lg:col-span-5">
            <div aria-live="polite" className="rounded-2xl border border-[rgba(13,17,24,0.08)] bg-[#FAFBFE] p-7">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-[#124ED8]">
                  Layer {selectedLayer.tier}
                </span>
                <span translate="no" className="font-mono text-xs text-[#5D677A]">
                  {selectedLayer.location}
                </span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-medium tracking-[-0.02em] text-[#0D1118]">
                {selectedLayer.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#464F60]">{selectedLayer.detail}</p>

              <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[rgba(13,17,24,0.08)] pt-5">
                {ARCH_LAYERS.map((layer) => {
                  const active = layer.id === selectedLayerId;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setSelectedLayerId(layer.id)}
                      className={`min-h-8 rounded-lg px-3 py-1 font-mono text-xs transition-colors ${
                        active
                          ? 'bg-[#165DFF] text-white'
                          : 'bg-white text-[#464F60] hover:bg-[#EBEFF6] hover:text-[#0D1118]'
                      }`}
                    >
                      {layer.tier}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 px-1 text-xs text-[#5D677A]">
              <div className="font-mono">Data flow path</div>
              <div translate="no" className="font-mono text-[#0D1118]">
                React 19 UI → Tauri 2 IPC → Loopback WS 1.0 → kryth-bridge → ToolRegistry
              </div>
            </div>
          </div>

          {/* 3D Isometric Staircase Stage on Right (7 cols) */}
          {stackView === 'exploded' ? (
            <div className="relative flex min-h-[450px] items-center justify-center overflow-hidden rounded-3xl border border-[rgba(13,17,24,0.08)] bg-[#F4F6FA] p-4 sm:min-h-[540px] sm:p-8 lg:col-span-7">
              <div
                style={{ perspective: '1400px' }}
                className="relative flex h-[390px] w-full max-w-[460px] items-center justify-center sm:h-[460px]"
              >
                <div
                  aria-hidden="true"
                  style={{ transform: 'translateY(146px) rotateX(54deg) rotateZ(-24deg)' }}
                  className="pointer-events-none absolute h-28 w-56 rounded-2xl border border-dashed border-[rgba(13,17,24,0.14)] bg-[#EBEFF6]/70 sm:h-32 sm:w-80"
                />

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
                          : 'border-[rgba(13,17,24,0.14)] bg-white/95 shadow-[0_8px_20px_-10px_rgba(13,17,24,0.1)] hover:border-[rgba(22,93,255,0.45)] hover:bg-white'
                      }`}
                    >
                      <span
                        className={`truncate font-mono text-xs font-medium ${
                          active ? 'text-[#124ED8]' : 'text-[#0D1118]'
                        }`}
                      >
                        {layer.tier} · {layer.name}
                      </span>
                      <span className="truncate font-mono text-[11px] text-[#5D677A]">
                        {active ? layer.location : 'Inspect layer'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[rgba(13,17,24,0.08)] border-y border-[rgba(13,17,24,0.08)] lg:col-span-7">
              {ARCH_LAYERS.map((layer) => {
                const isSelected = layer.id === selectedLayerId;
                return (
                  <div key={layer.id}>
                    <button
                      type="button"
                      aria-expanded={isSelected}
                      onClick={() => setSelectedLayerId(layer.id)}
                      className={`flex min-h-14 w-full items-center justify-between gap-4 px-2 py-3 text-left transition-colors duration-150 ${
                        isSelected ? 'text-[#124ED8]' : 'text-[#0D1118] hover:text-[#124ED8]'
                      }`}
                    >
                      <span className="flex items-center gap-3 text-sm font-medium">
                        <span className="font-mono text-xs text-[#5D677A]">{layer.tier}</span>
                        <span>{layer.name}</span>
                      </span>
                      <span translate="no" className="font-mono text-xs text-[#5D677A]">
                        {layer.location}
                      </span>
                    </button>
                    {isSelected && (
                      <p className="px-2 pb-4 text-sm leading-relaxed text-[#464F60]">{layer.detail}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Part B: Asymmetric 3-Piece Control & Boundary Bento */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Tile 1: Execution Modes (5 cols) */}
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[rgba(13,17,24,0.08)] bg-[#FAFBFE] p-6 sm:p-7 lg:col-span-5">
            <div className="space-y-4">
              <h3 className="font-display text-lg font-medium text-[#0D1118]">Execution modes</h3>
              <div
                role="tablist"
                aria-label="Execution mode policy"
                className="flex flex-wrap gap-1.5"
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
                      className={`min-h-8 rounded-full px-3.5 py-1 text-xs font-medium transition-colors duration-150 ${
                        selected
                          ? 'bg-[#165DFF] text-white'
                          : 'border border-[rgba(13,17,24,0.08)] bg-white text-[#464F60] hover:text-[#0D1118]'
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
              className="space-y-4"
            >
              <p className="text-xs leading-relaxed text-[#464F60]">{activeMode.description}</p>
              <dl className="grid grid-cols-2 gap-2.5">
                {[
                  { k: 'Read', v: activeMode.read },
                  { k: 'Write', v: activeMode.write },
                  { k: 'WebView2', v: activeMode.browser },
                  { k: 'Shell', v: activeMode.shell },
                ].map((cell) => (
                  <div key={cell.k} className="rounded-xl border border-[rgba(13,17,24,0.08)] bg-white px-3 py-2.5">
                    <dt className="text-[11px] text-[#5D677A]">{cell.k}</dt>
                    <dd className="mt-0.5 font-mono text-xs font-medium text-[#0D1118]">{cell.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Tile 2: Safe-Save Disk Check (4 cols) */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[rgba(13,17,24,0.08)] bg-white p-6 sm:p-7 lg:col-span-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-medium text-[#0D1118]">Safe-save disk check</h3>
              <div className="inline-flex rounded-full border border-[rgba(13,17,24,0.08)] bg-[#F4F6FA] p-1">
                <button
                  type="button"
                  aria-pressed={!syncConflict}
                  onClick={() => setSyncConflict(false)}
                  className={`min-h-7 rounded-full px-3 text-xs font-medium transition-colors duration-150 ${
                    !syncConflict ? 'bg-[#165DFF] text-white' : 'text-[#464F60] hover:text-[#0D1118]'
                  }`}
                >
                  Clean
                </button>
                <button
                  type="button"
                  aria-pressed={syncConflict}
                  onClick={() => setSyncConflict(true)}
                  className={`min-h-7 rounded-full px-3 text-xs font-medium transition-colors duration-150 ${
                    syncConflict ? 'bg-[#165DFF] text-white' : 'text-[#464F60] hover:text-[#0D1118]'
                  }`}
                >
                  Conflict
                </button>
              </div>
            </div>

            <div aria-live="polite" className="space-y-3 rounded-xl border border-[rgba(13,17,24,0.08)] bg-[#FAFBFE] p-4 font-mono text-xs">
              <div className="flex items-center justify-between gap-2 text-[#5D677A]">
                <span translate="no" className="min-w-0 truncate">src/middleware/auth.ts</span>
                <span className={`shrink-0 whitespace-nowrap font-medium ${syncConflict ? 'text-[#B91C1C]' : 'text-[#15803D]'}`}>
                  {syncConflict ? 'Hash mismatch' : 'Hash verified'}
                </span>
              </div>
              <div className="text-[#464F60]">
                {syncConflict
                  ? 'Expected base_sha 9f4c21a0, found 3b1e88c2 on disk.'
                  : 'Disk matches base_sha 9f4c21a0 — safe to apply patch.'}
              </div>
              <div className="border-t border-[rgba(13,17,24,0.08)] pt-2.5 font-sans text-xs text-[#0D1118]">
                {syncConflict
                  ? 'Write paused automatically so unsaved local edits stay intact.'
                  : 'Saved with automatic Shadow-Git checkpoint.'}
              </div>
            </div>
          </div>

          {/* Tile 3: Local Safety Guarantees (3 cols) */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[rgba(13,17,24,0.08)] bg-[#FAFBFE] p-6 sm:p-7 lg:col-span-3">
            <h3 className="font-display text-lg font-medium text-[#0D1118]">Local guarantees</h3>
            <dl className="divide-y divide-[rgba(13,17,24,0.08)]">
              {SECURITY_FACTS.map((item) => (
                <div key={item.title} className="py-3 first:pt-0 last:pb-0">
                  <dt className="text-xs font-medium text-[#0D1118]">{item.title}</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#464F60]">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
