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

type BrowserPanelMode = 'real' | 'simulator';
type BrowserViewStage = 'home' | 'results' | 'detail';

export function BrowserSection() {
  const prefersReduced = useReducedMotion();
  const [panelMode, setPanelMode] = useState<BrowserPanelMode>('real');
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
      className="border-b border-[rgba(15,19,26,0.08)] bg-[#F5F6FA] px-6 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* Left Narrative + Mode Switch */}
          <div className="space-y-8 lg:col-span-5">
            <SectionHeading
              label="Built-in Edge WebView2"
              title="A browser beside chat that respects your cursor"
              description="KRYTH opens child WebView2 tabs directly in the right panel whenever a task needs a web page. It reads DOM structure, acts through an isolated virtual pointer, and keeps your mouse free."
            />

            <ul className="space-y-4 border-t border-[rgba(15,19,26,0.08)] pt-7 text-sm leading-relaxed text-[#475061]">
              <li className="flex items-start gap-3">
                <Crosshair className="mt-0.5 h-4 w-4 shrink-0 text-[#124ED8]" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  <strong className="font-medium text-[#0F131A]">Ask KRYTH element picker:</strong> click any element on a live page to attach its selector and bounds to your prompt.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  <strong className="font-medium text-[#0F131A]">Authentic rendering:</strong> KRYTH never injects custom theme CSS into third-party websites.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  <strong className="font-medium text-[#0F131A]">Dynamic visibility:</strong> opens only when needed and parks cleanly when dismissed.
                </span>
              </li>
            </ul>

            <div
              role="tablist"
              aria-label="Browser preview mode"
              className="inline-flex items-center gap-1 rounded-xl border border-[rgba(15,19,26,0.1)] bg-white p-1 shadow-[0_1px_2px_rgba(15,19,26,0.04)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={panelMode === 'real'}
                onClick={() => setPanelMode('real')}
                className={`min-h-9 rounded-lg px-4 text-xs font-medium transition-colors duration-150 ${
                  panelMode === 'real'
                    ? 'bg-[#EEF3FF] text-[#124ED8]'
                    : 'text-[#475061] hover:text-[#0F131A]'
                }`}
              >
                Real WebView2 capture
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={panelMode === 'simulator'}
                onClick={() => setPanelMode('simulator')}
                className={`min-h-9 rounded-lg px-4 text-xs font-medium transition-colors duration-150 ${
                  panelMode === 'simulator'
                    ? 'bg-[#EEF3FF] text-[#124ED8]'
                    : 'text-[#475061] hover:text-[#0F131A]'
                }`}
              >
                Try virtual pointer
              </button>
            </div>
          </div>

          {/* Right Stage: 3D Tactile Real Capture OR Virtual Pointer Simulator */}
          <div className="lg:col-span-7">
            <SpatialCard3D maxTiltDeg={3} className="studio-window overflow-hidden rounded-2xl">
              {panelMode === 'real' ? (
                <div>
                  <img
                    src="/screenshots/browser-panel.png"
                    alt="KRYTH desktop workspace showing the embedded WebView2 browser open next to the conversation"
                    width={1920}
                    height={1200}
                    loading="eager"
                    decoding="async"
                    className="block w-full object-contain"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] px-5 py-3.5 text-xs text-[#5C6678]">
                    <span>Embedded Microsoft Edge WebView2 with Ask KRYTH toolbar</span>
                    <button
                      type="button"
                      onClick={() => setPanelMode('simulator')}
                      className="font-medium text-[#124ED8] hover:underline"
                    >
                      Run interactive pointer simulator
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] px-4 py-2.5">
                    <div role="tablist" aria-label="Browser simulator scenarios" className="flex flex-wrap gap-1">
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
                            className={`min-h-8 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                              active
                                ? 'bg-white text-[#124ED8] shadow-[0_1px_2px_rgba(15,19,26,0.06)]'
                                : 'text-[#475061] hover:text-[#0F131A]'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                    <span className="font-mono text-xs text-[#5C6678]">Offline simulator</span>
                  </div>

                  {/* Browser Toolbar */}
                  <div className="flex items-center gap-2 border-b border-[rgba(15,19,26,0.08)] bg-white p-2.5">
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label="Browser back"
                        disabled={viewStage === 'home'}
                        onClick={() => setViewStage(viewStage === 'detail' ? 'results' : 'home')}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(15,19,26,0.08)] bg-white text-[#475061] transition-colors hover:bg-[#F5F6FA] disabled:opacity-40"
                      >
                        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Browser forward"
                        disabled={!(viewStage === 'home' && typedText.length > 0)}
                        onClick={() => setViewStage('results')}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(15,19,26,0.08)] bg-white text-[#475061] transition-colors hover:bg-[#F5F6FA] disabled:opacity-40"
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
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(15,19,26,0.08)] bg-white text-[#475061] transition-colors hover:bg-[#F5F6FA]"
                      >
                        <RefreshCw className={`h-4 w-4 ${isLoadingPage ? 'animate-spin' : ''}`} strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-[rgba(15,19,26,0.08)] bg-[#F5F6FA] px-3 py-2 font-mono text-xs text-[#475061]">
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#5C6678]" strokeWidth={1.75} aria-hidden="true" />
                      <span translate="no" className="truncate">{currentUrl}</span>
                    </div>
                  </div>

                  {/* Progress Strip */}
                  <div className="h-[2px] w-full overflow-hidden bg-[#ECEFF4]">
                    <div
                      className={`h-full bg-[#165DFF] transition-[width,opacity] duration-200 ${
                        isLoadingPage ? 'w-3/4 opacity-100' : 'w-0 opacity-0'
                      }`}
                    />
                  </div>

                  {/* Prompt Bar + Browser Viewport */}
                  <div className="grid grid-cols-1 sm:grid-cols-[248px_1fr]">
                    <div className="flex flex-col justify-between gap-3 border-b border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] p-4 sm:border-b-0 sm:border-r">
                      <div className="space-y-2.5">
                        <label htmlFor="browser-sim-prompt" className="block text-xs font-medium text-[#5C6678]">
                          Instruction
                        </label>
                        <textarea
                          id="browser-sim-prompt"
                          name="browser-sim-prompt"
                          rows={3}
                          value={taskInput}
                          onChange={(e) => setTaskInput(e.target.value)}
                          placeholder="Describe a browser task…"
                          className="w-full resize-none rounded-lg border border-[rgba(15,19,26,0.1)] bg-white px-3 py-2 text-xs leading-relaxed text-[#0F131A] placeholder:text-[#5C6678] focus:border-[#165DFF] focus-visible:outline-2 focus-visible:outline-[#165DFF]"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={runAgentDemo}
                            disabled={isRunning}
                            className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#165DFF] px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#0E4FD8] disabled:opacity-60"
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
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(15,19,26,0.1)] bg-white text-[#475061] transition-colors hover:bg-[#ECEFF4]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div aria-live="polite" className="border-t border-[rgba(15,19,26,0.08)] pt-3 text-xs text-[#475061]">
                        {activePhaseIndex >= 0 ? (
                          <div className="space-y-0.5">
                            <div className="font-mono text-[#124ED8] tabular-nums">
                              {activePhaseIndex + 1}/{TIMELINE_PHASES.length} · {TIMELINE_PHASES[activePhaseIndex].label}
                            </div>
                            <div className="text-[#5C6678]">{TIMELINE_PHASES[activePhaseIndex].detail}</div>
                          </div>
                        ) : (
                          <span className="text-[#5C6678]">Press Run task to watch virtual pointer steps.</span>
                        )}
                      </div>
                    </div>

                    {/* Browser Viewport */}
                    <div className="relative min-h-[340px] overflow-hidden bg-white p-5">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-xs font-medium text-[#5C6678]">
                          <Globe className="h-3.5 w-3.5 text-[#124ED8]" strokeWidth={1.75} aria-hidden="true" />
                          <span>{scenario.tabTitle}</span>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                          <input
                            type="text"
                            readOnly
                            aria-label={scenario.searchPlaceholder}
                            value={typedText}
                            placeholder={scenario.searchPlaceholder}
                            className={`min-h-9 flex-1 rounded-lg border bg-[#FAFBFD] px-3 font-mono text-xs text-[#0F131A] placeholder:text-[#5C6678] ${
                              activePhaseIndex === 4 || activePhaseIndex === 5
                                ? 'border-[#165DFF] ring-2 ring-[#C7D8FF]'
                                : 'border-[rgba(15,19,26,0.1)]'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!typedText) setTypedText(scenario.typedQuery);
                              setViewStage('results');
                            }}
                            className="min-h-9 shrink-0 rounded-lg bg-[#0F131A] px-4 text-xs font-medium text-white transition-colors hover:bg-[#242B38]"
                          >
                            {scenario.actionButtonLabel}
                          </button>
                        </div>

                        {viewStage === 'home' && (
                          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                            <div className="rounded-xl border border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] p-4">
                              <div className="text-xs font-medium text-[#0F131A]">Structured DOM inspection</div>
                              <p className="mt-1 text-xs leading-relaxed text-[#5C6678]">
                                Reads accessibility roles and input targets before acting.
                              </p>
                            </div>
                            <div className="rounded-xl border border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] p-4">
                              <div className="text-xs font-medium text-[#0F131A]">Verified navigation</div>
                              <p className="mt-1 text-xs leading-relaxed text-[#5C6678]">
                                Confirms HTTP responses and page state after every step.
                              </p>
                            </div>
                          </div>
                        )}

                        {viewStage === 'results' && (
                          <div className="space-y-2.5">
                            <div className="font-mono text-xs text-[#5C6678]">
                              Matches for “{typedText || scenario.typedQuery}”
                            </div>
                            <button
                              type="button"
                              onClick={() => setViewStage('detail')}
                              className="w-full rounded-xl border border-[#C7D8FF] bg-[#EEF3FF]/60 p-4 text-left transition-colors hover:bg-[#EEF3FF]"
                            >
                              <div translate="no" className="font-mono text-xs text-[#124ED8]">{scenario.detailUrl}</div>
                              <div className="mt-0.5 text-sm font-medium text-[#0F131A]">{scenario.summaryTitle}</div>
                              <p className="mt-1 text-xs text-[#475061]">{scenario.summaryPoints[0]}</p>
                            </button>
                          </div>
                        )}

                        {viewStage === 'detail' && (
                          <div aria-live="polite" className="space-y-2.5 rounded-xl border border-[#BDE7CA] bg-[#F0FDF4] p-4">
                            <div className="flex items-center justify-between text-xs font-medium text-[#15803D]">
                              <span>{showSummary ? 'Extracted summary' : 'Opened page'}</span>
                              <span className="font-mono">200 OK</span>
                            </div>
                            <div className="text-sm font-medium text-[#0F131A]">{scenario.summaryTitle}</div>
                            <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#475061]">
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
          </div>
        </div>
      </div>
    </section>
  );
}
