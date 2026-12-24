import { useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { KrythDesktopAppUi, type KrythScreenId } from './KrythDesktopAppUi';
import { SectionHeading } from './SectionHeading';

const WORKSPACE_SCREENS: Array<{
  id: KrythScreenId;
  shortLabel: string;
  title: string;
  caption: string;
  badge: string;
}> = [
  {
    id: 'home',
    shortLabel: 'Workspace home',
    title: 'Workspace home',
    caption: 'Calm composer centered over projects, skills, and saved sessions — click any card or sidebar item to explore',
    badge: 'Loopback WS Connected',
  },
  {
    id: 'execution',
    shortLabel: 'Live Diff & Shell',
    title: 'Tool execution stream',
    caption: 'Inspect step-by-step tool reasoning, multi-file diffs, and ConPTY approval gates inside one window',
    badge: 'Code & Diff mode',
  },
  {
    id: 'browser',
    shortLabel: 'WebView2',
    title: 'Side-by-side WebView2',
    caption: 'Live browser pane next to chat with interactive Ask KRYTH element picker and endpoint state toggle',
    badge: 'Dynamic right panel',
  },
  {
    id: 'memory',
    shortLabel: 'Shadow-Git',
    title: 'Memory & Shadow-Git',
    caption: 'Full-text SQLite FTS5 memory search and live non-destructive Shadow-Git workspace snapshots',
    badge: 'Instant rewind',
  },
  {
    id: 'skills',
    shortLabel: 'Skills',
    title: 'Skills & plugins',
    caption: 'Toggle workspace, global, and built-in skills or configure MCP server integrations per workflow',
    badge: 'Per-workflow skills',
  },
  {
    id: 'settings',
    shortLabel: 'Settings',
    title: 'Models & diagnostics',
    caption: 'API keys in Windows Credential Manager, workspace startup defaults, and bridge status',
    badge: 'Zero telemetry',
  },
];

export function WorkbenchSection() {
  const [galleryIndex, setGalleryIndex] = useState<number>(0);

  const activeScreen = WORKSPACE_SCREENS[galleryIndex];

  const handleSelectById = (nextId: KrythScreenId) => {
    const idx = WORKSPACE_SCREENS.findIndex((s) => s.id === nextId);
    if (idx >= 0) setGalleryIndex(idx);
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % WORKSPACE_SCREENS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + WORKSPACE_SCREENS.length) % WORKSPACE_SCREENS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = WORKSPACE_SCREENS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      setGalleryIndex(nextIdx);
      document.getElementById(`shot-tab-${WORKSPACE_SCREENS[nextIdx].id}`)?.focus();
    }
  };

  const goPrev = () => setGalleryIndex((prev) => (prev - 1 + WORKSPACE_SCREENS.length) % WORKSPACE_SCREENS.length);
  const goNext = () => setGalleryIndex((prev) => (prev + 1) % WORKSPACE_SCREENS.length);

  return (
    <section
      id="workbench"
      className="overflow-hidden border-b border-[rgba(13,17,24,0.08)] bg-white px-6 py-28 sm:px-8 sm:py-36 lg:px-12 lg:py-40"
    >
      <div className="mx-auto max-w-7xl space-y-14">
        <SectionHeading
          align="center"
          label="Interactive Desktop Space"
          title="Every view rendered live in 3D perspective"
          description="Explore KRYTH's real desktop views in 3D space. Switch sidebar screens, toggle skills, search FTS5 memory, inspect diffs, and run command approvals inside the workspace."
        />

        {/* Full-Width 3D Perspective Coverflow Stage powered by Live Interactive React UI */}
        <div className="space-y-10">
          <div className="spatial-perspective relative mx-auto flex h-[540px] w-full max-w-6xl items-center justify-center sm:h-[580px] lg:h-[600px]">
            {WORKSPACE_SCREENS.map((item, idx) => {
              let delta = idx - galleryIndex;
              if (delta > WORKSPACE_SCREENS.length / 2) delta -= WORKSPACE_SCREENS.length;
              if (delta < -WORKSPACE_SCREENS.length / 2) delta += WORKSPACE_SCREENS.length;

              const absDelta = Math.abs(delta);
              const isCenter = delta === 0;
              const isAdjacent = absDelta === 1;
              const visible = absDelta <= 1;

              const translateXPercent = delta * 56;
              const translateZPx = isCenter ? 0 : -240;
              const rotateYDeg = delta * -20;
              const scaleVal = isCenter ? 1 : 0.82;

              return (
                <div
                  key={item.id}
                  role={isCenter ? 'tabpanel' : undefined}
                  id={isCenter ? `shot-panel-${item.id}` : undefined}
                  aria-labelledby={isCenter ? `shot-tab-${item.id}` : undefined}
                  aria-hidden={!isCenter}
                  inert={!isCenter ? true : undefined}
                  onClick={isAdjacent ? () => setGalleryIndex(idx) : undefined}
                  style={{
                    transform: `translate3d(${translateXPercent}%, 0px, ${translateZPx}px) rotateY(${rotateYDeg}deg) scale(${scaleVal})`,
                    zIndex: isCenter ? 30 : isAdjacent ? 20 : 10,
                    opacity: isCenter ? 1 : isAdjacent ? 0.45 : 0,
                    pointerEvents: visible ? 'auto' : 'none',
                  }}
                  className={`absolute h-[520px] w-[94%] max-w-[920px] overflow-hidden rounded-2xl border bg-white transition-[transform,opacity,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:h-[550px] sm:w-[84%] ${
                    isCenter
                      ? 'border-[rgba(13,17,24,0.12)] shadow-[0_36px_96px_-32px_rgba(13,17,24,0.28)]'
                      : 'cursor-pointer border-[rgba(13,17,24,0.08)] shadow-[0_18px_48px_-20px_rgba(13,17,24,0.14)] hover:opacity-75'
                  }`}
                >
                  <KrythDesktopAppUi
                    screen={item.id}
                    interactive={isCenter}
                    onSelectScreen={handleSelectById}
                  />
                </div>
              );
            })}
          </div>

          {/* Centered Architectural Caption & Circular Orbit Switcher */}
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center">
            <div aria-live="polite" className="space-y-1.5">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-[#124ED8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                <span>{activeScreen.badge}</span>
              </div>
              <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#0D1118]">
                {activeScreen.title}
              </h3>
              <p className="text-sm text-[#464F60]">{activeScreen.caption}</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous KRYTH desktop screen"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(13,17,24,0.12)] bg-white text-[#0D1118] transition-colors hover:bg-[#F4F6FA]"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <div
                role="tablist"
                aria-label="Interactive KRYTH desktop views"
                className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[rgba(13,17,24,0.08)] bg-[#F4F6FA] p-1"
              >
                {WORKSPACE_SCREENS.map((item, idx) => {
                  const active = idx === galleryIndex;
                  return (
                    <button
                      key={item.id}
                      id={`shot-tab-${item.id}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={`shot-panel-${item.id}`}
                      tabIndex={active ? 0 : -1}
                      onClick={() => setGalleryIndex(idx)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`min-h-8 rounded-full px-3.5 py-1 text-xs font-medium transition-colors duration-150 ${
                        active
                          ? 'bg-[#0D1118] text-white'
                          : 'text-[#464F60] hover:text-[#0D1118]'
                      }`}
                    >
                      {item.shortLabel}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next KRYTH desktop screen"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(13,17,24,0.12)] bg-white text-[#0D1118] transition-colors hover:bg-[#F4F6FA]"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
