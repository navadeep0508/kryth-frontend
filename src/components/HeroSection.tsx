import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  ArrowLeft,
  Bell,
  FileCode2,
  Home,
  KeyRound,
  Layers,
  LayoutTemplate,
  MessageSquare,
  MoreVertical,
  OctagonX,
  PanelLeftClose,
  Pencil,
  Play,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  Workflow,
  X,
  ChevronDown,
  Move,
  Check,
} from 'lucide-react';
import { GrassHillsCanvas } from './GrassHillsCanvas';
import { RELEASE } from '../data/releaseData';

interface StepNodePos {
  id: 'trigger' | 'stop' | 'validate';
  x: number; // px in base unscaled canvas coordinate system (0..580)
  y: number; // px in base unscaled canvas coordinate system (0..300)
}

const INITIAL_NODES: Record<StepNodePos['id'], StepNodePos> = {
  trigger: { id: 'trigger', x: 24, y: 66 },
  stop: { id: 'stop', x: 240, y: 42 },
  validate: { id: 'validate', x: 256, y: 120 },
};

const MARQUEE_BRANDS = [
  { name: 'zentiq', glyph: 'M4 4h10l-5 8h5v4H4l5-8H4V4z' },
  { name: 'Pagewell', glyph: 'M5 3h7a4 4 0 0 1 0 8H8v6H5V3zm3 3v3h4a1.5 1.5 0 0 0 0-3H8z' },
  { name: 'Clovr', glyph: 'M10 3a4 4 0 1 1 0 7a4 4 0 1 1 0 7a4 4 0 1 1-7-3.5a4 4 0 1 1 7-3.5' },
  { name: 'Unibit', glyph: 'M4 4h4v10a2 2 0 1 0 4 0V4h4v10a6 6 0 1 1-12 0V4z' },
  { name: 'Cronda', glyph: 'M10 3a7 7 0 1 0 6.5 9.6l-3.2-1.2A3.6 3.6 0 1 1 10 6.4c1.3 0 2.5.7 3.1 1.7l3.2-1.3A7 7 0 0 0 10 3z' },
  { name: 'Orbyn', glyph: 'M10 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14zm0 3.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7z' },
] as const;

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const canvasAreaRef = useRef<HTMLDivElement>(null);
  const dashRef = useRef<HTMLDivElement>(null);

  const [cursorNorm, setCursorNorm] = useState({ x: 0.5, y: 0.5 });
  const targetTiltRef = useRef({ rx: 0, ry: 0, lift: 0 });
  const currentTiltRef = useRef({ rx: 0, ry: 0, lift: 0 });

  // Draggable workflow state
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [draggingId, setDraggingId] = useState<StepNodePos['id'] | null>(null);
  const [hasDraggedOnce, setHasDraggedOnce] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [zoomPct, setZoomPct] = useState(80);
  const [published, setPublished] = useState(false);
  const [rightOpen, setRightOpen] = useState(true);

  const dragMetaRef = useRef<{
    id: StepNodePos['id'];
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  // Smooth 8% per-frame 3D dashboard tilt & lift
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const tick = () => {
      const cur = currentTiltRef.current;
      const tgt = targetTiltRef.current;
      cur.rx += (tgt.rx - cur.rx) * 0.08;
      cur.ry += (tgt.ry - cur.ry) * 0.08;
      cur.lift += (tgt.lift - cur.lift) * 0.08;

      if (dashRef.current) {
        dashRef.current.style.transform = `perspective(160rem) translate3d(0, ${cur.lift.toFixed(3)}rem, 0) rotateX(${cur.rx.toFixed(3)}deg) rotateY(${cur.ry.toFixed(3)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Track pointer globally across hero for seamless WebGL wind + 3D dashboard tilt
  const handleHeroPointerMove = (e: PointerEvent<HTMLElement>) => {
    const nx = Math.min(1, Math.max(0, e.clientX / Math.max(1, window.innerWidth)));
    const ny = Math.min(1, Math.max(0, e.clientY / Math.max(1, window.innerHeight)));
    setCursorNorm({ x: nx, y: ny });

    targetTiltRef.current = {
      ry: (nx - 0.5) * 9, // up to ±4.5deg
      rx: (0.5 - ny) * 8, // up to ±4deg
      lift: (0.5 - ny) * -1.4, // rises gently as cursor moves up
    };
  };

  const handleHeroPointerLeave = () => {
    setCursorNorm({ x: 0.5, y: 0.5 });
    targetTiltRef.current = { rx: 0, ry: 0, lift: 0 };
  };

  // Drag workflow step card inside dot-grid canvas
  const handleStepPointerDown = (e: PointerEvent<HTMLDivElement>, id: StepNodePos['id']) => {
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    setDraggingId(id);
    setHasDraggedOnce(true);
    dragMetaRef.current = {
      id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: nodes[id].x,
      origY: nodes[id].y,
    };
  };

  const handleStepPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.id !== draggingId) return;

    const area = canvasAreaRef.current;
    const scaleFactor = zoomPct / 80;
    const dx = (e.clientX - meta.startClientX) / scaleFactor;
    const dy = (e.clientY - meta.startClientY) / scaleFactor;

    const maxX = area ? Math.max(260, area.clientWidth / scaleFactor - 190) : 440;
    const maxY = area ? Math.max(160, area.clientHeight / scaleFactor - 76) : 240;

    const nextX = Math.max(8, Math.min(maxX, meta.origX + dx));
    const nextY = Math.max(36, Math.min(maxY, meta.origY + dy));

    setNodes((prev) => ({
      ...prev,
      [meta.id]: { id: meta.id, x: nextX, y: nextY },
    }));
  };

  const handleStepPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragMetaRef.current) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    dragMetaRef.current = null;
    setDraggingId(null);
    setSaveStatus('saving');
    window.setTimeout(() => setSaveStatus('saved'), 700);
  };

  const resetWorkflow = () => {
    setNodes(INITIAL_NODES);
    setZoomPct(80);
    setPublished(false);
    setRightOpen(true);
    setSaveStatus('saving');
    window.setTimeout(() => setSaveStatus('saved'), 500);
  };

  // Compute cubic S-curves from Trigger right edge -> Stop left edge and Validate left edge
  const buildCurve = (fromX: number, fromY: number, toX: number, toY: number) => {
    const dx = Math.max(44, Math.abs(toX - fromX) * 0.55);
    return `M ${fromX} ${fromY} C ${fromX + dx} ${fromY}, ${toX - dx} ${toY}, ${toX} ${toY}`;
  };

  const triggerOutX = nodes.trigger.x + 178;
  const triggerOutY = nodes.trigger.y + 34;
  const stopInX = nodes.stop.x;
  const stopInY = nodes.stop.y + 20;
  const valInX = nodes.validate.x;
  const valInY = nodes.validate.y + 28;

  const canvasScale = zoomPct / 80;

  return (
    <section
      id="product"
      ref={heroRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      style={{
        background: 'linear-gradient(180deg, #1B48E8 0%, #1B48E8 80%, #2A5BF0 100%)',
      }}
      className="relative h-[96.8rem] w-full overflow-hidden text-white select-none"
    >
      {/* Top Navbar (6.6rem tall, 1.4rem side padding, square-cornered shell except pills/circles) */}
      <header className="relative z-40 mx-auto flex h-[6.6rem] w-full items-center justify-between px-[1.4rem] sm:px-[3.2rem]">
        <div className="flex items-center">
          <a href="#product" className="inline-flex items-center gap-[1rem] text-white no-underline">
            <span className="flex h-[3.2rem] w-[3.2rem] shrink-0 items-center justify-center rounded-full bg-white p-[0.45rem]">
              <img
                src="/brand/kryth-logo.png"
                alt="KRYTH"
                className="h-full w-full object-contain"
              />
            </span>
            <span translate="no" className="text-[1.9rem] font-medium tracking-[-0.02em]">
              KRYTH
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="ml-[8.6rem] hidden items-center gap-[2.7rem] max-[900px]:hidden md:flex"
          >
            {[
              { label: 'Product', href: '#product' },
              { label: 'Use cases', href: '#use-cases' },
              { label: 'Workspace', href: '#workspace-canvas' },
              { label: 'Release', href: '#download' },
              { label: 'FAQ', href: '#faq' },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-[1.12rem] font-medium uppercase tracking-[0.06em] text-white/90 transition-opacity hover:text-white hover:opacity-100"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-[1rem]">
          <a
            href={RELEASE.repositoryUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="hidden h-[4.2rem] items-center rounded-full border border-white/28 px-[1.8rem] text-[1.3rem] font-medium text-white transition-colors hover:bg-white/10 min-[561px]:inline-flex"
          >
            GitHub
          </a>
          <a
            href="#download"
            className="inline-flex h-[4.2rem] items-center rounded-full bg-white px-[2.1rem] text-[1.3rem] font-medium text-[#0B0B0F] transition-colors hover:bg-white/92"
          >
            Download
          </a>
        </div>
      </header>

      {/* Centred Editorial Copy Block (starts 5rem below nav) */}
      <div className="relative z-30 mx-auto mt-[5rem] flex max-w-[78rem] flex-col items-center px-[2rem] text-center">
        {/* Badge pill */}
        <div
          style={{ animationDelay: '0s' }}
          className="fm-rise inline-flex h-[3.1rem] items-center gap-[0.9rem] rounded-full border border-white/30 bg-white/8 pl-[0.4rem] pr-[1.4rem]"
        >
          <span className="flex h-[2.3rem] w-[2.3rem] items-center justify-center rounded-full bg-white text-[#1B48E8]">
            <Layers className="h-[1.3rem] w-[1.3rem]" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="text-[1.08rem] font-medium tracking-[0.04em] text-white">
            NATIVE WINDOWS WORKSPACE · {RELEASE.versionTag.toUpperCase()}
          </span>
        </div>

        {/* Display Headline (Newsreader 300, -0.05em tracking) */}
        <h1
          style={{ animationDelay: '0.07s' }}
          className="fm-rise font-editorial mt-[2.4rem] text-[6.5rem] leading-[0.99] text-white max-[560px]:text-[4.6rem]"
        >
          Automation that
          <br />
          adapts to every team
        </h1>

        <p
          style={{ animationDelay: '0.14s' }}
          className="fm-rise mt-[1.9rem] max-w-[54rem] text-[1.42rem] leading-[1.45] text-white/86"
        >
          Ask <span translate="no">KRYTH</span> in plain English to inspect repos, patch files with live diffs, run <span translate="no">ConPTY</span> commands, and drive <span translate="no">WebView2</span> tabs locally on Windows.
        </p>

        <div
          style={{ animationDelay: '0.21s' }}
          className="fm-rise mt-[2.6rem] flex flex-wrap items-center justify-center gap-[2rem] max-[560px]:flex-col max-[560px]:gap-[1.2rem]"
        >
          <a
            href="#use-cases"
            className="inline-flex h-[4rem] items-center justify-center bg-[#0B0B0F] px-[2.2rem] text-[1.3rem] font-medium text-white transition-colors hover:bg-[#181822]"
          >
            Explore Use Cases
          </a>
          <a
            href="#download"
            className="inline-flex items-center gap-[0.7rem] text-[1.3rem] font-medium text-white/95 transition-opacity hover:opacity-80"
          >
            <Play className="h-[1.15rem] w-[1.15rem] fill-white" aria-hidden="true" />
            <span>Download Windows {RELEASE.versionTag} ({RELEASE.size})</span>
          </a>
        </div>
      </div>

      {/* Centered Tilting Interactive Dashboard (98 x 46rem, top 49.2rem, behind grass hills!) */}
      <div
        id="workspace-canvas"
        className="fm-dash-rise absolute left-1/2 top-[49.2rem] z-10 -translate-x-1/2 max-[900px]:w-[74rem] max-[560px]:left-[4rem] max-[560px]:w-[60rem] max-[560px]:translate-x-0"
      >
        <div
          ref={dashRef}
          style={{
            transform: 'perspective(160rem) rotateX(0deg) rotateY(0deg)',
            boxShadow: '0 3.2rem 8rem -1.2rem rgba(9, 24, 92, 0.58)',
          }}
          className="grid h-[46rem] w-[98rem] grid-cols-[17.5rem_1fr] overflow-hidden border border-black/10 bg-white text-left text-[#0B0B0F] max-[900px]:w-[74rem] max-[560px]:w-[60rem]"
        >
          {/* Left Sidebar (17.5rem, off-white, hairline right border) */}
          <aside className="flex flex-col border-r border-[#E5E6EB] bg-[#F9FAFB] p-[1.2rem]">
            <div className="flex items-center justify-between px-[0.4rem] py-[0.4rem]">
              <span className="inline-flex items-center gap-[0.7rem]">
                <img src="/brand/kryth-logo.png" alt="" className="h-[1.8rem] w-[1.8rem]" />
                <span translate="no" className="text-[1.4rem] font-semibold tracking-tight text-[#0B0B0F]">
                  KRYTH
                </span>
              </span>
              <PanelLeftClose className="h-[1.4rem] w-[1.4rem] text-[#6B7280]" aria-hidden="true" />
            </div>

            <div className="mt-[1.2rem] flex items-center justify-between rounded-full border border-[#E5E6EB] bg-white px-[1.1rem] py-[0.65rem] text-[1.1rem] text-[#6B7280]">
              <span className="inline-flex items-center gap-[0.55rem]">
                <Search className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                <span>Search…</span>
              </span>
              <span className="font-mono text-[1rem] text-[#9CA3AF]">⌘F</span>
            </div>

            <div className="mt-[1.8rem] px-[0.6rem] text-[0.95rem] font-semibold tracking-[0.06em] text-[#6B7280]">
              OVERVIEW
            </div>

            <nav aria-label="Workspace navigation" className="mt-[0.6rem] space-y-[0.25rem] text-[1.18rem]">
              {[
                { label: 'Home', Icon: Home, active: false },
                { label: 'Workflow', Icon: Workflow, active: true },
                { label: 'Credentials', Icon: KeyRound, active: false },
                { label: 'Templates', Icon: LayoutTemplate, active: false },
              ].map(({ label, Icon, active }) => (
                <div
                  key={label}
                  className={`flex items-center gap-[0.8rem] px-[0.8rem] py-[0.65rem] ${
                    active ? 'bg-[#E9EAEE] font-medium text-[#0B0B0F]' : 'text-[#4B5563]'
                  }`}
                >
                  <Icon className="h-[1.3rem] w-[1.3rem] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{label}</span>
                </div>
              ))}
            </nav>

            <div className="mt-auto flex items-center gap-[0.6rem] rounded-full border border-[#E5E6EB] bg-white px-[0.9rem] py-[0.45rem] text-[1.05rem] font-medium text-[#15803D]">
              <span className="h-[0.6rem] w-[0.6rem] rounded-full bg-[#16A34A]" aria-hidden="true" />
              <span>Bridge connected</span>
            </div>
          </aside>

          {/* Main Dashboard Area */}
          <div className="flex min-w-0 flex-col">
            {/* Top Bar (4.9rem) */}
            <div className="flex h-[4.9rem] shrink-0 items-center justify-between border-b border-[#E5E6EB] bg-white px-[1.6rem]">
              <div className="flex items-center gap-[0.55rem] text-[1.18rem] text-[#6B7280]">
                <span>Projects</span>
                <span>/</span>
                <span>HR Management</span>
                <span>/</span>
                <strong className="font-semibold text-[#0B0B0F]">All Workflows</strong>
              </div>

              <div className="flex items-center gap-[0.8rem]">
                <span className="flex h-[2.8rem] w-[2.8rem] items-center justify-center rounded-full border border-[#E5E6EB] text-[#4B5563]">
                  <MessageSquare className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
                </span>
                <span className="flex h-[2.8rem] w-[2.8rem] items-center justify-center rounded-full border border-[#E5E6EB] text-[#4B5563]">
                  <Bell className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
                </span>
                <span className="inline-flex h-[2.8rem] items-center gap-[0.55rem] rounded-full bg-[#8B5CF6] px-[1.2rem] text-[1.12rem] font-medium text-white">
                  <span>Get AI Insight</span>
                  <Sparkles className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                </span>
                <span
                  aria-hidden="true"
                  style={{ backgroundPosition: '0% 0%' }}
                  className="fm-avatar-sprite h-[2.8rem] w-[2.8rem] rounded-full border border-black/10"
                />
              </div>
            </div>

            {/* Dot-Grid Canvas Area */}
            <div ref={canvasAreaRef} className="fm-dash-dots relative min-h-0 flex-1 overflow-hidden">
              {/* Top Floating Title Bar */}
              <div className="relative z-20 mx-[1.4rem] mt-[1.2rem] flex items-center justify-between border border-black/6 bg-white px-[1.4rem] py-[0.85rem] shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
                <div className="flex items-center gap-[0.9rem]">
                  <button
                    type="button"
                    onClick={resetWorkflow}
                    aria-label="Reset workflow title"
                    className="inline-flex items-center gap-[0.65rem] text-[1.25rem] font-medium text-[#0B0B0F]"
                  >
                    <ArrowLeft className="h-[1.35rem] w-[1.35rem] text-[#6B7280]" aria-hidden="true" />
                    <span>Auth &amp; Onboarding</span>
                  </button>
                  <span className="rounded-full bg-[#EFEFF1] px-[0.85rem] py-[0.2rem] text-[0.95rem] font-semibold tracking-[0.04em] text-[#6B7280]">
                    {published ? 'LIVE' : 'DRAFT'}
                  </span>
                </div>

                <div className="flex items-center gap-[1rem]">
                  <span className="hidden items-center gap-[0.45rem] text-[1.1rem] text-[#15803D] sm:inline-flex">
                    <RefreshCw className={`h-[1.15rem] w-[1.15rem] ${saveStatus === 'saving' ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>{saveStatus === 'saving' ? 'Saving…' : 'Saved just now'}</span>
                  </span>

                  <div aria-hidden="true" className="hidden -space-x-[0.6rem] sm:flex">
                    <span style={{ backgroundPosition: '0% 0%' }} className="fm-avatar-sprite h-[2.4rem] w-[2.4rem] rounded-full border-2 border-white" />
                    <span style={{ backgroundPosition: '50% 0%' }} className="fm-avatar-sprite h-[2.4rem] w-[2.4rem] rounded-full border-2 border-white" />
                    <span style={{ backgroundPosition: '100% 0%' }} className="fm-avatar-sprite h-[2.4rem] w-[2.4rem] rounded-full border-2 border-white" />
                  </div>

                  <span className="hidden h-[1.8rem] w-px bg-[#E5E6EB] sm:inline-block" />

                  <button
                    type="button"
                    onClick={() => {
                      setSaveStatus('saving');
                      window.setTimeout(() => setSaveStatus('saved'), 450);
                    }}
                    className="rounded-full border border-[#D4D6DC] bg-white px-[1.2rem] py-[0.45rem] text-[1.1rem] font-medium text-[#0B0B0F] hover:bg-[#F4F5F7]"
                  >
                    Save Draft
                  </button>

                  <button
                    type="button"
                    onClick={() => setPublished((p) => !p)}
                    className={`inline-flex items-center gap-[0.4rem] rounded-full px-[1.35rem] py-[0.45rem] text-[1.1rem] font-medium text-white transition-colors ${
                      published ? 'bg-[#15803D]' : 'bg-[#0B0B0F] hover:bg-[#1D1D26]'
                    }`}
                  >
                    {published ? (
                      <>
                        <span>Published</span>
                        <Check className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
                      </>
                    ) : (
                      <span>Publish</span>
                    )}
                  </button>
                  <MoreVertical className="h-[1.3rem] w-[1.3rem] text-[#6B7280]" aria-hidden="true" />
                </div>
              </div>

              {/* Right-hand Validation Inspector Panel (18rem, hidden <=900px) */}
              {rightOpen && (
                <div className="absolute top-[6.6rem] right-[1.4rem] z-20 w-[18rem] border border-black/8 bg-white p-[1.2rem] shadow-[0_6px_20px_rgba(0,0,0,0.06)] max-[900px]:hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-[0.7rem]">
                      <span className="flex h-[2.2rem] w-[2.2rem] items-center justify-center rounded-full bg-[#E8853A] text-white">
                        <FileCode2 className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
                      </span>
                      <span className="text-[1.25rem] font-medium text-[#0B0B0F]">Validate</span>
                    </div>
                    <button
                      type="button"
                      aria-label="Close inspector panel"
                      onClick={() => setRightOpen(false)}
                      className="text-[#6B7280] hover:text-[#0B0B0F]"
                    >
                      <X className="h-[1.3rem] w-[1.3rem]" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-[1.2rem] space-y-[1rem]">
                    <div className="flex items-center justify-between border border-[#E5E6EB] bg-[#F9FAFB] px-[0.9rem] py-[0.75rem] text-[1.1rem] text-[#374151]">
                      <span className="truncate">Validate auth diff</span>
                      <Pencil className="h-[1.1rem] w-[1.1rem] shrink-0 text-[#6B7280]" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="mb-[0.4rem] text-[1.05rem] text-[#6B7280]">Next Step</div>
                      <div className="flex items-center justify-between border border-[#E5E6EB] bg-white px-[0.9rem] py-[0.75rem] text-[1.1rem] text-[#0B0B0F]">
                        <span className="truncate">Verify WebView2 &amp; ConPTY</span>
                        <ChevronDown className="h-[1.2rem] w-[1.2rem] shrink-0 text-[#6B7280]" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Left Hint & Bottom Undo / Zoom Bar */}
              {!hasDraggedOnce && (
                <div className="pointer-events-none absolute top-[6.8rem] left-[1.6rem] z-10 inline-flex items-center gap-[0.55rem] bg-white/85 px-[0.9rem] py-[0.4rem] text-[1.1rem] text-[#4B5563]">
                  <Move className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                  <span>Drag the steps</span>
                </div>
              )}

              <div className="absolute bottom-[5.8rem] left-[1.6rem] z-20 flex items-center gap-[0.4rem] rounded-full border border-black/8 bg-white px-[0.8rem] py-[0.45rem] shadow-xs">
                <button
                  type="button"
                  onClick={resetWorkflow}
                  aria-label="Reset workflow layout"
                  className="p-[0.3rem] text-[#4B5563] hover:text-[#0B0B0F]"
                >
                  <RotateCcw className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
                </button>
                <span className="h-[1.2rem] w-px bg-[#E5E6EB]" />
                <button
                  type="button"
                  onClick={resetWorkflow}
                  aria-label="Redo workflow reset"
                  className="p-[0.3rem] text-[#9CA3AF] hover:text-[#0B0B0F]"
                >
                  <RotateCw className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
                </button>
              </div>

              <div className="absolute bottom-[5.8rem] left-[45%] z-20 flex items-center gap-[0.9rem] rounded-full border border-black/8 bg-white px-[1.1rem] py-[0.45rem] text-[1.15rem] font-medium text-[#0B0B0F] shadow-xs">
                <button
                  type="button"
                  aria-label="Zoom out workflow"
                  onClick={() => setZoomPct((z) => Math.max(60, z - 10))}
                  className="px-[0.3rem] text-[#4B5563] hover:text-[#0B0B0F]"
                >
                  −
                </button>
                <span className="w-[3.4rem] text-center font-mono tabular-nums">{zoomPct}%</span>
                <button
                  type="button"
                  aria-label="Zoom in workflow"
                  onClick={() => setZoomPct((z) => Math.min(110, z + 10))}
                  className="px-[0.3rem] text-[#4B5563] hover:text-[#0B0B0F]"
                >
                  +
                </button>
              </div>

              {/* Scaled Draggable Workflow Stage & Live Marching S-Curve SVG Connectors */}
              <div
                style={{
                  transform: `scale(${canvasScale})`,
                  transformOrigin: 'top left',
                }}
                className="relative h-full w-full"
              >
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d={buildCurve(triggerOutX, triggerOutY, stopInX, stopInY)}
                    fill="none"
                    stroke="#E8853A"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                    className="fm-march"
                  />
                  <path
                    d={buildCurve(triggerOutX, triggerOutY, valInX, valInY)}
                    fill="none"
                    stroke="#E8853A"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                    className="fm-march"
                  />
                </svg>

                {/* Step 1: Trigger Card (lilac strip + purple label) */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Trigger step — drag to reposition"
                  onPointerDown={(e) => handleStepPointerDown(e, 'trigger')}
                  onPointerMove={handleStepPointerMove}
                  onPointerUp={handleStepPointerUp}
                  style={{ left: `${nodes.trigger.x}px`, top: `${nodes.trigger.y}px` }}
                  className={`absolute w-[178px] cursor-grab border bg-white active:cursor-grabbing ${
                    draggingId === 'trigger'
                      ? 'border-[#165DFF] ring-2 ring-[#165DFF]/40 shadow-[0_14px_32px_rgba(0,0,0,0.16)]'
                      : 'border-black/10 shadow-[0_4px_14px_rgba(0,0,0,0.06)]'
                  }`}
                >
                  <div className="flex items-center justify-between bg-[#F3E8FF] px-2.5 py-1 text-[10px] font-semibold text-[#7C3AED]">
                    <span>Trigger</span>
                    <MoreVertical className="h-3 w-3" aria-hidden="true" />
                  </div>
                  <div className="px-2.5 py-2 text-[11px] font-medium text-[#0B0B0F]">
                    Inspect workspace auth
                  </div>
                </div>

                {/* Step 2: Pill node "Stop and verify" */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Approval gate step — drag to reposition"
                  onPointerDown={(e) => handleStepPointerDown(e, 'stop')}
                  onPointerMove={handleStepPointerMove}
                  onPointerUp={handleStepPointerUp}
                  style={{ left: `${nodes.stop.x}px`, top: `${nodes.stop.y}px` }}
                  className={`absolute inline-flex cursor-grab items-center gap-2 rounded-full border bg-white px-3 py-2 text-[11px] font-medium text-[#0B0B0F] active:cursor-grabbing ${
                    draggingId === 'stop'
                      ? 'border-[#165DFF] ring-2 ring-[#165DFF]/40 shadow-[0_14px_32px_rgba(0,0,0,0.16)]'
                      : 'border-black/10 shadow-[0_4px_14px_rgba(0,0,0,0.06)]'
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#EF4444] text-white">
                    <OctagonX className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>Stop &amp; approve shell</span>
                </div>

                {/* Step 3: Validate Card */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Validate step — drag to reposition"
                  onPointerDown={(e) => handleStepPointerDown(e, 'validate')}
                  onPointerMove={handleStepPointerMove}
                  onPointerUp={handleStepPointerUp}
                  style={{ left: `${nodes.validate.x}px`, top: `${nodes.validate.y}px` }}
                  className={`absolute w-[186px] cursor-grab border bg-white active:cursor-grabbing ${
                    draggingId === 'validate'
                      ? 'border-[#165DFF] ring-2 ring-[#165DFF]/40 shadow-[0_14px_32px_rgba(0,0,0,0.16)]'
                      : 'border-black/10 shadow-[0_4px_14px_rgba(0,0,0,0.06)]'
                  }`}
                >
                  <div className="flex items-center justify-between bg-[#FFF4EB] px-2.5 py-1 text-[10px] font-semibold text-[#C2410C]">
                    <span>Validate</span>
                    <MoreVertical className="h-3 w-3" aria-hidden="true" />
                  </div>
                  <div className="px-2.5 py-2 text-[11px] font-medium text-[#0B0B0F]">
                    Verify diff &amp; ConPTY tests
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Core WebGL Cursor-Driven Grass Hills Layer (pinned 10.5rem below hero bottom, z-20) */}
      <GrassHillsCanvas cursorNormX={cursorNorm.x} cursorNormY={cursorNorm.y} />

      {/* Customer Logos Marquee sitting across the grass (4.4rem above bottom, z-30) */}
      <div
        style={{
          maskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
        className="pointer-events-none absolute inset-x-0 bottom-[4.4rem] z-30 overflow-hidden"
      >
        <div className="fm-marquee-track items-center gap-[7.6rem] pr-[7.6rem]">
          {[...MARQUEE_BRANDS, ...MARQUEE_BRANDS, ...MARQUEE_BRANDS].map((brand, idx) => (
            <div key={`${brand.name}-${idx}`} className="inline-flex shrink-0 items-center gap-[1rem] text-white/95">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-[2.2rem] w-[2.2rem]" aria-hidden="true">
                <path d={brand.glyph} />
              </svg>
              <span className="text-[2.2rem] font-semibold tracking-[-0.03em]">{brand.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
