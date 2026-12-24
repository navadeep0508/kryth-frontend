import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crosshair,
  Globe,
  Loader2,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import {
  BROWSER_SCENARIOS,
  TIMELINE_PHASES,
  type BrowserScenario,
  type BrowserScenarioId,
} from '../data/browserAgentData';
import { SectionHeading } from './SectionHeading';
import { SpatialCard3D } from './SpatialCard3D';
import { KrythDesktopAppUi } from './KrythDesktopAppUi';

type BrowserPanelMode = 'simulator' | 'real';
type BrowserViewStage = 'home' | 'results' | 'detail';

export function BrowserSection() {
  const prefersReduced = useReducedMotion();
  const [panelMode, setPanelMode] = useState<BrowserPanelMode>('simulator');
  const [scenarioId, setScenarioId] = useState<BrowserScenarioId>('web-research');
  const scenario: BrowserScenario =
    BROWSER_SCENARIOS.find((s) => s.id === scenarioId) ?? BROWSER_SCENARIOS[0];

  const [taskInput, setTaskInput] = useState<string>(scenario.defaultPrompt);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [activePhaseIndex, setActivePhaseIndex] = useState<number>(-1);
  const [typedText, setTypedText] = useState<string>('');
  const [viewStage, setViewStage] = useState<BrowserViewStage>('home');
  const [isLoadingPage, setIsLoadingPage] = useState<boolean>(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 16, y: 18 });
  const [isClicking, setIsClicking] = useState<boolean>(false);
  const [showCursor, setShowCursor] = useState<boolean>(false);
  const [showSummary, setShowSummary] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const resetDemo = (nextScenario?: BrowserScenario) => {
    clearTimers();
    const target = nextScenario ?? scenario;
    setIsRunning(false);
    setActivePhaseIndex(-1);
    setTypedText('');
    setViewStage('home');
    setIsLoadingPage(false);
    setCursorPos({ x: 18, y: 18 });
    setIsClicking(false);
    setShowCursor(false);
    setShowSummary(false);
    if (nextScenario) {
      setTaskInput(target.defaultPrompt);
    }
  };

  const handleSelectScenario = (next: BrowserScenario) => {
    setScenarioId(next.id);
    resetDemo(next);
  };

  const handleScenarioKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % BROWSER_SCENARIOS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + BROWSER_SCENARIOS.length) % BROWSER_SCENARIOS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = BROWSER_SCENARIOS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const target = BROWSER_SCENARIOS[nextIdx];
      handleSelectScenario(target);
      document.getElementById(`browser-scenario-${target.id}`)?.focus();
    }
  };

  const schedule = (delay: number, fn: () => void) => {
    const id = window.setTimeout(fn, prefersReduced ? Math.min(delay, 90) : delay);
    timersRef.current.push(id);
  };

  const triggerClick = () => {
    setIsClicking(true);
    schedule(220, () => setIsClicking(false));
  };

  const runAgentDemo = () => {
    resetDemo();
    setIsRunning(true);
    setShowCursor(true);

    setActivePhaseIndex(0);
    schedule(280, () => setActivePhaseIndex(1));
    schedule(600, () => setActivePhaseIndex(2));
    schedule(920, () => {
      setActivePhaseIndex(3);
      setCursorPos(scenario.cursorPath.input);
    });

    schedule(1350, () => {
      setActivePhaseIndex(4);
      triggerClick();
    });

    const query = scenario.typedQuery;
    const typingStart = 1650;
    const charInterval = prefersReduced ? 10 : 55;

    schedule(typingStart, () => setActivePhaseIndex(5));

    for (let i = 1; i <= query.length; i++) {
      schedule(typingStart + i * charInterval, () => setTypedText(query.slice(0, i)));
    }

    const afterTyping = typingStart + query.length * charInterval + 220;

    schedule(afterTyping, () => setCursorPos(scenario.cursorPath.button));
    schedule(afterTyping + 360, () => {
      setActivePhaseIndex(6);
      triggerClick();
      setIsLoadingPage(true);
    });

    schedule(afterTyping + 820, () => {
      setIsLoadingPage(false);
      setViewStage('results');
      setCursorPos(scenario.cursorPath.result);
    });

    schedule(afterTyping + 1320, () => {
      triggerClick();
      setIsLoadingPage(true);
    });

    schedule(afterTyping + 1780, () => {
      setIsLoadingPage(false);
      setViewStage('detail');
      setActivePhaseIndex(7);
    });

    schedule(afterTyping + 2260, () => {
      setActivePhaseIndex(8);
      setShowSummary(true);
      setIsRunning(false);
    });
  };

  const currentUrl =
    viewStage === 'home'
      ? scenario.startUrl
      : viewStage === 'results'
        ? scenario.resultUrl
        : scenario.detailUrl;

  return (
    <section
      id="browser"
      className="border-b border-[rgba(13,17,24,0.08)] bg-[#F4F6FA] px-6 py-28 sm:px-8 sm:py-36 lg:px-12 lg:py-40"
    >
      <div className="mx-auto max-w-6xl space-y-14">
        {/* Centered Panoramic Narrative */}
        <SectionHeading
          align="center"
          label="Built-in Edge WebView2"
          title="A browser beside chat that respects your cursor"
          description="Whenever a prompt needs a live page, KRYTH opens child WebView2 tabs directly inside the workspace, inspects DOM accessibility roles, and acts via an isolated virtual pointer."
          aside={
            <div
              role="tablist"
              aria-label="Browser preview mode"
              className="inline-flex items-center gap-1 rounded-full border border-[rgba(13,17,24,0.1)] bg-white p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={panelMode === 'simulator'}
                onClick={() => setPanelMode('simulator')}
                className={`min-h-9 rounded-full px-5 text-xs font-medium transition-colors duration-150 ${
                  panelMode === 'simulator'
                    ? 'bg-[#0D1118] text-white'
                    : 'text-[#464F60] hover:text-[#0D1118]'
                }`}
              >
                Virtual pointer sandbox
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={panelMode === 'real'}
                onClick={() => setPanelMode('real')}
                className={`min-h-9 rounded-full px-5 text-xs font-medium transition-colors duration-150 ${
                  panelMode === 'real'
                    ? 'bg-[#0D1118] text-white'
                    : 'text-[#464F60] hover:text-[#0D1118]'
                }`}
              >
                Split WebView2 UI
              </button>
            </div>
          }
        />

        {/* Panoramic 3D Tilt Browser Stage (Full 1152px width, spacious internal framing) */}
        <SpatialCard3D maxTiltDeg={2.2} className="studio-window overflow-hidden rounded-2xl">
          {panelMode === 'real' ? (
            <div className="h-[520px] sm:h-[560px]">
              <KrythDesktopAppUi screen="browser" interactive />
            </div>
          ) : (
            <div className="bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(13,17,24,0.08)] bg-[#FAFBFE] px-5 py-3">
                <div role="tablist" aria-label="Browser simulator scenarios" className="flex flex-wrap gap-1.5">
                  {BROWSER_SCENARIOS.map((item, idx) => {
                    const active = item.id === scenario.id;
                    return (
                      <button
                        key={item.id}
                        id={`browser-scenario-${item.id}`}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        tabIndex={active ? 0 : -1}
                        onClick={() => handleSelectScenario(item)}
                        onKeyDown={(e) => handleScenarioKeyDown(e, idx)}
                        className={`min-h-8 rounded-full px-3.5 py-1 text-xs font-medium transition-colors duration-150 ${
                          active
                            ? 'bg-[#EEF3FF] text-[#124ED8]'
                            : 'text-[#464F60] hover:bg-white hover:text-[#0D1118]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-xs text-[#5D677A]">Offline simulator</span>
              </div>

              {/* Address & Nav Toolbar */}
              <div className="flex items-center gap-2.5 border-b border-[rgba(13,17,24,0.08)] bg-white px-4 py-3">
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Browser back"
                    disabled={viewStage === 'home'}
                    onClick={() => setViewStage(viewStage === 'detail' ? 'results' : 'home')}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(13,17,24,0.08)] bg-white text-[#464F60] transition-colors hover:bg-[#F4F6FA] disabled:opacity-40"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Browser forward"
                    disabled={!(viewStage === 'home' && typedText.length > 0)}
                    onClick={() => setViewStage('results')}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(13,17,24,0.08)] bg-white text-[#464F60] transition-colors hover:bg-[#F4F6FA] disabled:opacity-40"
                  >
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Refresh browser"
                    onClick={() => {
                      setIsLoadingPage(true);
                      schedule(240, () => setIsLoadingPage(false));
                    }}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(13,17,24,0.08)] bg-white text-[#464F60] transition-colors hover:bg-[#F4F6FA]"
                  >
                    <RefreshCw className={`h-4 w-4 ${isLoadingPage ? 'animate-spin' : ''}`} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>

                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-[rgba(13,17,24,0.08)] bg-[#F4F6FA] px-3.5 py-2 font-mono text-xs text-[#464F60]">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#5D677A]" strokeWidth={1.75} aria-hidden="true" />
                  <span translate="no" className="truncate">{currentUrl}</span>
                </div>
              </div>

              <div className="h-[2px] w-full overflow-hidden bg-[#EBEFF6]">
                <div
                  className={`h-full bg-[#165DFF] transition-[width,opacity] duration-200 ${
                    isLoadingPage ? 'w-3/4 opacity-100' : 'w-0 opacity-0'
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr]">
                <div className="flex flex-col justify-between gap-4 border-b border-[rgba(13,17,24,0.08)] bg-[#FAFBFE] p-5 lg:border-b-0 lg:border-r">
                  <div className="space-y-3">
                    <label htmlFor="browser-sim-prompt" className="block text-xs font-medium text-[#5D677A]">
                      Browser instruction
                    </label>
                    <textarea
                      id="browser-sim-prompt"
                      name="browser-sim-prompt"
                      rows={3}
                      value={taskInput}
                      onChange={(e) => setTaskInput(e.target.value)}
                      placeholder="Describe a browser task…"
                      className="w-full resize-none rounded-xl border border-[rgba(13,17,24,0.1)] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#0D1118] placeholder:text-[#5D677A] focus:border-[#165DFF] focus-visible:outline-2 focus-visible:outline-[#165DFF]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={runAgentDemo}
                        disabled={isRunning}
                        className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#165DFF] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#0E4FD8] disabled:opacity-60"
                      >
                        {isRunning ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            <span>Running…</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>Run task</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => resetDemo()}
                        aria-label="Reset browser simulator"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(13,17,24,0.1)] bg-white text-[#464F60] transition-colors hover:bg-[#EBEFF6]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div aria-live="polite" className="border-t border-[rgba(13,17,24,0.08)] pt-4 text-xs text-[#464F60]">
                    {activePhaseIndex >= 0 ? (
                      <div className="space-y-1">
                        <div className="font-mono text-[#124ED8] tabular-nums">
                          {activePhaseIndex + 1}/{TIMELINE_PHASES.length} · {TIMELINE_PHASES[activePhaseIndex].label}
                        </div>
                        <div className="text-[#5D677A]">{TIMELINE_PHASES[activePhaseIndex].detail}</div>
                      </div>
                    ) : (
                      <span className="text-[#5D677A]">Press Run task to watch isolated virtual pointer navigation.</span>
                    )}
                  </div>
                </div>

                {/* Live DOM Simulation Viewport */}
                <div className="relative min-h-[360px] overflow-hidden bg-white p-6 sm:p-8">
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#5D677A]">
                      <Globe className="h-3.5 w-3.5 text-[#124ED8]" strokeWidth={1.75} aria-hidden="true" />
                      <span>{scenario.tabTitle}</span>
                    </div>

                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <input
                        type="text"
                        readOnly
                        aria-label={scenario.searchPlaceholder}
                        value={typedText}
                        placeholder={scenario.searchPlaceholder}
                        className={`min-h-10 flex-1 rounded-xl border bg-[#FAFBFE] px-3.5 font-mono text-xs text-[#0D1118] placeholder:text-[#5D677A] ${
                          activePhaseIndex === 4 || activePhaseIndex === 5
                            ? 'border-[#165DFF] ring-2 ring-[#C7D8FF]'
                            : 'border-[rgba(13,17,24,0.1)]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!typedText) setTypedText(scenario.typedQuery);
                          setViewStage('results');
                        }}
                        className="min-h-10 shrink-0 rounded-xl bg-[#0D1118] px-5 text-xs font-medium text-white transition-colors hover:bg-[#1E2533]"
                      >
                        {scenario.actionButtonLabel}
                      </button>
                    </div>

                    {viewStage === 'home' && (
                      <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                        <div className="rounded-xl border border-[rgba(13,17,24,0.08)] bg-[#FAFBFE] p-4">
                          <div className="text-xs font-medium text-[#0D1118]">Structured DOM inspection</div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#5D677A]">
                            Reads accessibility roles and input targets before acting.
                          </p>
                        </div>
                        <div className="rounded-xl border border-[rgba(13,17,24,0.08)] bg-[#FAFBFE] p-4">
                          <div className="text-xs font-medium text-[#0D1118]">Verified navigation</div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#5D677A]">
                            Confirms HTTP responses and page state after every step.
                          </p>
                        </div>
                      </div>
                    )}

                    {viewStage === 'results' && (
                      <div className="space-y-2.5">
                        <div className="font-mono text-xs text-[#5D677A]">
                          Matches for “{typedText || scenario.typedQuery}”
                        </div>
                        <button
                          type="button"
                          onClick={() => setViewStage('detail')}
                          className="w-full rounded-xl border border-[#C7D8FF] bg-[#EEF3FF]/60 p-4 text-left transition-colors hover:bg-[#EEF3FF]"
                        >
                          <div translate="no" className="font-mono text-xs text-[#124ED8]">{scenario.detailUrl}</div>
                          <div className="mt-1 text-sm font-medium text-[#0D1118]">{scenario.summaryTitle}</div>
                          <p className="mt-1 text-xs text-[#464F60]">{scenario.summaryPoints[0]}</p>
                        </button>
                      </div>
                    )}

                    {viewStage === 'detail' && (
                      <div aria-live="polite" className="space-y-3 rounded-xl border border-[#BDE7CA] bg-[#F0FDF4] p-5">
                        <div className="flex items-center justify-between text-xs font-medium text-[#15803D]">
                          <span>{showSummary ? 'Extracted summary' : 'Opened page'}</span>
                          <span className="font-mono">200 OK</span>
                        </div>
                        <div className="text-sm font-medium text-[#0D1118]">{scenario.summaryTitle}</div>
                        <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#464F60]">
                          {scenario.summaryPoints.map((pt) => (
                            <li key={pt}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {showCursor && (
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        left: `${cursorPos.x}%`,
                        top: `${cursorPos.y}%`,
                        scale: isClicking ? 0.9 : 1,
                      }}
                      transition={
                        prefersReduced ? { duration: 0.05 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                      }
                      className="pointer-events-none absolute z-20 -translate-x-1 -translate-y-1"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M4 3L19 10.5L12.5 12.8L10.2 19.5L4 3Z"
                          fill="#165DFF"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          )}
        </SpatialCard3D>

        {/* Clean 3-Column Horizontal Editorial Capabilities Strip Below Stage */}
        <div className="grid grid-cols-1 gap-8 border-t border-[rgba(13,17,24,0.08)] pt-10 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <Crosshair className="mt-0.5 h-4 w-4 shrink-0 text-[#124ED8]" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <h3 className="text-sm font-medium text-[#0D1118]">Ask KRYTH element picker</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#464F60]">
                Click any element inside an active tab to attach its selector and bounding region directly to your prompt.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <h3 className="text-sm font-medium text-[#0D1118]">Authentic site rendering</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#464F60]">
                KRYTH never overrides styles on third-party websites, so local staging apps test under true browser conditions.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <h3 className="text-sm font-medium text-[#0D1118]">Dynamic panel parking</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#464F60]">
                Child WebView2 views open beside chat when needed and park cleanly when dismissed without hogging desktop windows.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
