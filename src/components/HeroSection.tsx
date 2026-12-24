import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  MoreVertical,
  Move,
  OctagonX,
  PanelLeftClose,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Search,
  ShieldCheck,
  Terminal,
  Workflow,
  X,
} from 'lucide-react';
import { GrassHillsCanvas } from './GrassHillsCanvas';
import { RELEASE } from '../data/releaseData';

type StepId = 'plan' | 'gate' | 'verify';
type PanelSurface = 'light' | 'cobalt' | 'obsidian';
type SidebarModule = 'Automations' | 'WebView2' | 'Diff & Git' | 'ConPTY Shell';

interface StepNodePos {
  id: StepId;
  x: number;
  y: number;
}

const INITIAL_NODES: Record<StepId, StepNodePos> = {
  plan: { id: 'plan', x: 22, y: 38 },
  gate: { id: 'gate', x: 236, y: 16 },
  verify: { id: 'verify', x: 248, y: 82 },
};

const MODULE_PRESETS: Record<
  SidebarModule,
  {
    title: string;
    breadcrumb: string;
    planLabel: string;
    gateLabel: string;
    verifyLabel: string;
    inspectorTitle: string;
    inspectorField: string;
    nextStep: string;
  }
> = {
  Automations: {
    title: 'Workspace Patch Flow',
    breadcrumb: 'kci / Automations',
    planLabel: 'Inspect repo & resolve_path()',
    gateLabel: 'Approve ConPTY shell',
    verifyLabel: 'Verify diff & pytest',
    inspectorTitle: 'Diff & Guard',
    inspectorField: 'apply_patch · tokens.css (+8 -2)',
    nextStep: 'Run pytest & snapshot diff',
  },
  WebView2: {
    title: 'DOM Selector Workflow',
    breadcrumb: 'kci / WebView2 Tab 02',
    planLabel: 'Read DOM accessibility tree',
    gateLabel: 'Pause for login cookie',
    verifyLabel: 'Capture viewport screenshot',
    inspectorTitle: 'Browser Guard',
    inspectorField: 'agent_control: Isolated pointer',
    nextStep: 'Commit DOM selector action',
  },
  'Diff & Git': {
    title: 'Shadow-Git Checkpoint',
    breadcrumb: 'kci / Shadow-Git',
    planLabel: 'Hash base_sha pre-write',
    gateLabel: 'Block external traversal',
    verifyLabel: 'Rewind clean snapshot',
    inspectorTitle: 'Path Boundary',
    inspectorField: 'resolve_path(): Canonical OK',
    nextStep: 'Stage clean workspace diff',
  },
  'ConPTY Shell': {
    title: 'Supervised Command Run',
    breadcrumb: 'kci / ConPTY Term',
    planLabel: 'Spawn bounded PowerShell',
    gateLabel: 'Confirm destructive flag',
    verifyLabel: 'Stream exit code & tests',
    inspectorTitle: 'Shell Audit',
    inspectorField: 'xterm · utf8 · 18ms latency',
    nextStep: 'Report verified exit status',
  },
};

const SURFACE_THEMES: Record<
  PanelSurface,
  {
    label: string;
    swatch: string;
    shellBg: string;
    shellBorder: string;
    sidebarBg: string;
    sidebarBorder: string;
    sidebarText: string;
    sidebarMuted: string;
    activeNavBg: string;
    activeNavText: string;
    topbarBg: string;
    topbarText: string;
    topbarMuted: string;
    dotGridClass: string;
    floatingBarBg: string;
    floatingBarText: string;
    cardBg: string;
    cardBorder: string;
    cardText: string;
    inspectorBg: string;
    inspectorFieldBg: string;
    connectorStroke: string;
    pillBorder: string;
  }
> = {
  light: {
    label: 'Light',
    swatch: '#FFFFFF',
    shellBg: '#FFFFFF',
    shellBorder: 'rgba(17, 24, 39, 0.12)',
    sidebarBg: '#F9FAFB',
    sidebarBorder: '#E5E6EB',
    sidebarText: '#111827',
    sidebarMuted: '#6B7280',
    activeNavBg: '#EEF4FF',
    activeNavText: '#165DFF',
    topbarBg: '#FFFFFF',
    topbarText: '#111827',
    topbarMuted: '#6B7280',
    dotGridClass: 'fm-dash-dots-light',
    floatingBarBg: '#FFFFFF',
    floatingBarText: '#111827',
    cardBg: '#FFFFFF',
    cardBorder: 'rgba(17, 24, 39, 0.12)',
    cardText: '#111827',
    inspectorBg: '#FFFFFF',
    inspectorFieldBg: '#F9FAFB',
    connectorStroke: '#165DFF',
    pillBorder: '#E5E6EB',
  },
  cobalt: {
    label: 'Cobalt',
    swatch: '#165DFF',
    shellBg: '#0E2D85',
    shellBorder: 'rgba(255, 255, 255, 0.18)',
    sidebarBg: '#0A2269',
    sidebarBorder: 'rgba(255, 255, 255, 0.14)',
    sidebarText: '#FFFFFF',
    sidebarMuted: 'rgba(255, 255, 255, 0.68)',
    activeNavBg: 'rgba(22, 93, 255, 0.45)',
    activeNavText: '#FFFFFF',
    topbarBg: '#0B2776',
    topbarText: '#FFFFFF',
    topbarMuted: 'rgba(255, 255, 255, 0.68)',
    dotGridClass: 'fm-dash-dots-cobalt',
    floatingBarBg: '#091E5A',
    floatingBarText: '#FFFFFF',
    cardBg: '#1237A1',
    cardBorder: 'rgba(255, 255, 255, 0.24)',
    cardText: '#FFFFFF',
    inspectorBg: '#091E5A',
    inspectorFieldBg: '#0E2D85',
    connectorStroke: '#93C5FD',
    pillBorder: 'rgba(255, 255, 255, 0.22)',
  },
  obsidian: {
    label: 'Obsidian',
    swatch: '#0F172A',
    shellBg: '#0F172A',
    shellBorder: 'rgba(148, 163, 184, 0.2)',
    sidebarBg: '#0B1120',
    sidebarBorder: '#1E293B',
    sidebarText: '#F8FAFC',
    sidebarMuted: '#94A3B8',
    activeNavBg: 'rgba(22, 93, 255, 0.25)',
    activeNavText: '#60A5FA',
    topbarBg: '#111827',
    topbarText: '#F8FAFC',
    topbarMuted: '#94A3B8',
    dotGridClass: 'fm-dash-dots-obsidian',
    floatingBarBg: '#1E293B',
    floatingBarText: '#F8FAFC',
    cardBg: '#1E293B',
    cardBorder: '#334155',
    cardText: '#F8FAFC',
    inspectorBg: '#111827',
    inspectorFieldBg: '#1E293B',
    connectorStroke: '#60A5FA',
    pillBorder: '#334155',
  },
};

const KRYTH_CAPABILITIES = [
  {
    name: 'WebView2',
    glyph: 'M10 2a8 8 0 1 0 0 16a8 8 0 0 0 0-16zm0 2.5a5.5 5.5 0 0 1 4.9 3H5.1A5.5 5.5 0 0 1 10 4.5zM4.6 9.5h10.8a5.6 5.6 0 0 1 0 2H4.6a5.6 5.6 0 0 1 0-2zm.5 4h9.8A5.5 5.5 0 0 1 10 15.5a5.5 5.5 0 0 1-4.9-2z',
  },
  {
    name: 'ConPTY Shell',
    glyph: 'M3 4h14v12H3V4zm2 2v8h10V6H5zm1.5 2L9 10l-2.5 2l1 1l3.5-3L7.5 7l-1 1zm4 3.5H13V13h-2.5v-1.5z',
  },
  {
    name: 'Shadow-Git',
    glyph: 'M6 3a2.5 2.5 0 1 0 .8 4.9v4.2a2.5 2.5 0 1 0 1.6 0V9.4c.5.4 1.3.6 2.1.6h1a2.5 2.5 0 1 0 0-1.6h-1c-1.1 0-1.9-.6-2.1-1.3V7.9A2.5 2.5 0 0 0 6 3z',
  },
  {
    name: 'Path Guard',
    glyph: 'M10 2l6 2.5v4.8c0 3.9-2.5 7.4-6 8.7c-3.5-1.3-6-4.8-6-8.7V4.5L10 2zm0 4.2l-3.2 1.3v2.4c0 2.1 1.3 4 3.2 4.8c1.9-.8 3.2-2.7 3.2-4.8V7.5L10 6.2z',
  },
  {
    name: 'Patch Diffs',
    glyph: 'M4 3h8l4 4v10H4V3zm2 2v10h8V8h-3V5H6zm2 4h4v1.5H8V9zm0 3h4v1.5H8V12z',
  },
  {
    name: 'PyBridge WS',
    glyph: 'M4 6a2 2 0 0 1 2-2h3v2H6v8h3v2H6a2 2 0 0 1-2-2V6zm7-2h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3v-2h3V6h-3V4zm-3 5h4v2H8V9z',
  },
] as const;

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const canvasAreaRef = useRef<HTMLDivElement>(null);
  const dashRef = useRef<HTMLDivElement>(null);

  const [cursorNorm, setCursorNorm] = useState({ x: 0.5, y: 0.5 });
  const targetTiltRef = useRef({ rx: 0, ry: 0, lift: 0 });
  const currentTiltRef = useRef({ rx: 0, ry: 0, lift: 0 });

  const [surface, setSurface] = useState<PanelSurface>('light');
  const [activeModule, setActiveModule] = useState<SidebarModule>('Automations');
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [draggingId, setDraggingId] = useState<StepId | null>(null);
  const [hasDraggedOnce, setHasDraggedOnce] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [zoomPct, setZoomPct] = useState(80);
  const [published, setPublished] = useState(false);
  const [rightOpen, setRightOpen] = useState(true);

  const dragMetaRef = useRef<{
    id: StepId;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const theme = SURFACE_THEMES[surface];
  const preset = MODULE_PRESETS[activeModule];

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

  const handleHeroPointerMove = (e: PointerEvent<HTMLElement>) => {
    const nx = Math.min(1, Math.max(0, e.clientX / Math.max(1, window.innerWidth)));
    const ny = Math.min(1, Math.max(0, e.clientY / Math.max(1, window.innerHeight)));
    setCursorNorm({ x: nx, y: ny });

    targetTiltRef.current = {
      ry: (nx - 0.5) * 9,
      rx: (0.5 - ny) * 8,
      lift: (0.5 - ny) * -1.4,
    };
  };

  const handleHeroPointerLeave = () => {
    setCursorNorm({ x: 0.5, y: 0.5 });
    targetTiltRef.current = { rx: 0, ry: 0, lift: 0 };
  };

  const handleStepPointerDown = (e: PointerEvent<HTMLDivElement>, id: StepId) => {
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

    const maxX = area ? Math.max(220, area.clientWidth / scaleFactor - 190) : 430;
    const maxY = area ? Math.max(140, area.clientHeight / scaleFactor - 76) : 220;

    const nextX = Math.max(8, Math.min(maxX, meta.origX + dx));
    const nextY = Math.max(10, Math.min(maxY, meta.origY + dy));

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
    window.setTimeout(() => setSaveStatus('saved'), 650);
  };

  const resetWorkflow = () => {
    setNodes(INITIAL_NODES);
    setZoomPct(80);
    setPublished(false);
    setRightOpen(true);
    setSaveStatus('saving');
    window.setTimeout(() => setSaveStatus('saved'), 450);
  };

  const buildCurve = (fromX: number, fromY: number, toX: number, toY: number) => {
    const dx = Math.max(42, Math.abs(toX - fromX) * 0.55);
    return `M ${fromX} ${fromY} C ${fromX + dx} ${fromY}, ${toX - dx} ${toY}, ${toX} ${toY}`;
  };

  const planOutX = nodes.plan.x + 178;
  const planOutY = nodes.plan.y + 32;
  const gateInX = nodes.gate.x;
  const gateInY = nodes.gate.y + 18;
  const verifyInX = nodes.verify.x;
  const verifyInY = nodes.verify.y + 28;
  const canvasScale = zoomPct / 80;

  return (
    <section
      id="product"
      ref={heroRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      style={{
        background: 'linear-gradient(180deg, #165DFF 0%, #1553EE 76%, #1D5AF5 100%)',
      }}
      className="relative h-[96.8rem] w-full overflow-hidden text-white select-none"
    >
      {/* Top Navbar (6.6rem tall) */}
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
            className="inline-flex h-[4.2rem] items-center rounded-full bg-white px-[2.1rem] text-[1.3rem] font-medium text-[#111827] transition-colors hover:bg-white/92"
          >
            Download
          </a>
        </div>
      </header>

      {/* Centred Editorial Copy Block */}
      <div className="relative z-30 mx-auto mt-[3.4rem] flex max-w-[78rem] flex-col items-center px-[2rem] text-center max-[560px]:mt-[2.8rem]">
        <div
          style={{ animationDelay: '0s' }}
          className="fm-rise inline-flex h-[3.1rem] items-center gap-[0.9rem] rounded-full border border-white/30 bg-white/10 pl-[0.4rem] pr-[1.4rem]"
        >
          <span className="flex h-[2.3rem] w-[2.3rem] items-center justify-center rounded-full bg-white text-[#165DFF]">
            <Layers className="h-[1.3rem] w-[1.3rem]" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="text-[1.08rem] font-medium tracking-[0.04em] text-white">
            NATIVE WINDOWS WORKSPACE · {RELEASE.versionTag.toUpperCase()}
          </span>
        </div>

        <h1
          style={{ animationDelay: '0.07s' }}
          className="fm-rise font-editorial mt-[2.1rem] text-[6.5rem] leading-[0.99] text-white max-[560px]:text-[4.6rem]"
        >
          One workspace that
          <br />
          acts across your stack
        </h1>

        <p
          style={{ animationDelay: '0.14s' }}
          className="fm-rise mt-[1.6rem] max-w-[54rem] text-[1.42rem] leading-[1.45] text-white/88"
        >
          Ask <span translate="no">KRYTH</span> in plain English to inspect repos, patch files with live diffs, run <span translate="no">ConPTY</span> shells, and drive <span translate="no">WebView2</span> tabs locally on Windows.
        </p>

        <div
          style={{ animationDelay: '0.21s' }}
          className="fm-rise mt-[2.3rem] flex flex-wrap items-center justify-center gap-[2rem] max-[560px]:flex-col max-[560px]:gap-[1.2rem]"
        >
          <a
            href="#use-cases"
            className="inline-flex h-[4rem] items-center justify-center bg-[#0B0B0F] px-[2.2rem] text-[1.3rem] font-medium text-white transition-colors hover:bg-[#171A24]"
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

      {/* Interactive Tilting & Surface-Adaptive KRYTH Dashboard (behind hills on bottom) */}
      <div
        id="workspace-canvas"
        className="fm-dash-rise absolute left-1/2 top-[44.5rem] z-10 w-[98rem] -translate-x-1/2 max-[900px]:w-[74rem] max-[560px]:top-[48rem] max-[560px]:w-[42rem]"
      >
        <div
          ref={dashRef}
          style={{
            backgroundColor: theme.shellBg,
            borderColor: theme.shellBorder,
            transform: 'perspective(160rem) rotateX(0deg) rotateY(0deg)',
            boxShadow: '0 3.2rem 8rem -1.2rem rgba(9, 24, 92, 0.58)',
          }}
          className="grid h-[47rem] w-full grid-cols-[18rem_1fr] overflow-hidden border text-left transition-colors duration-200 max-[560px]:h-[42rem] max-[560px]:grid-cols-[12.8rem_1fr]"
        >
          {/* Left KRYTH NavRail Sidebar */}
          <aside
            style={{
              backgroundColor: theme.sidebarBg,
              borderColor: theme.sidebarBorder,
              color: theme.sidebarText,
            }}
            className="flex flex-col border-r p-[1.2rem] transition-colors duration-200 max-[560px]:p-[0.9rem]"
          >
            <div className="flex items-center justify-between px-[0.4rem] py-[0.3rem]">
              <span className="inline-flex items-center gap-[0.7rem]">
                <img src="/brand/kryth-logo.png" alt="" className="h-[1.8rem] w-[1.8rem]" />
                <span translate="no" className="text-[1.4rem] font-semibold tracking-tight">
                  KRYTH
                </span>
              </span>
              <PanelLeftClose
                style={{ color: theme.sidebarMuted }}
                className="h-[1.4rem] w-[1.4rem] max-[560px]:hidden"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              onClick={resetWorkflow}
              style={{
                borderColor: theme.pillBorder,
                backgroundColor: theme.floatingBarBg,
                color: theme.floatingBarText,
              }}
              className="mt-[1rem] flex items-center justify-center gap-[0.55rem] border px-[0.9rem] py-[0.55rem] text-[1.12rem] font-medium transition-opacity hover:opacity-90"
            >
              <Plus className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
              <span>New Task</span>
            </button>

            <div
              style={{
                borderColor: theme.pillBorder,
                backgroundColor: theme.floatingBarBg,
                color: theme.sidebarMuted,
              }}
              className="mt-[0.8rem] hidden items-center justify-between rounded-full border px-[1rem] py-[0.55rem] text-[1.08rem] min-[561px]:flex"
            >
              <span className="inline-flex items-center gap-[0.5rem]">
                <Search className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
                <span>Search…</span>
              </span>
              <span className="font-mono text-[0.98rem] opacity-75">Ctrl+K</span>
            </div>

            <div
              style={{ color: theme.sidebarMuted }}
              className="mt-[1.4rem] px-[0.6rem] text-[0.95rem] font-semibold tracking-[0.06em]"
            >
              WORKSPACE
            </div>

            <nav aria-label="Workspace panels" className="mt-[0.5rem] space-y-[0.25rem] text-[1.15rem]">
              {(
                [
                  { label: 'Automations' as SidebarModule, Icon: Workflow },
                  { label: 'WebView2' as SidebarModule, Icon: Globe },
                  { label: 'Diff & Git' as SidebarModule, Icon: GitBranch },
                  { label: 'ConPTY Shell' as SidebarModule, Icon: Terminal },
                ] as const
              ).map(({ label, Icon }) => {
                const isActive = activeModule === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setActiveModule(label)}
                    style={{
                      backgroundColor: isActive ? theme.activeNavBg : 'transparent',
                      color: isActive ? theme.activeNavText : theme.sidebarMuted,
                    }}
                    className="flex w-full items-center gap-[0.75rem] px-[0.8rem] py-[0.6rem] text-left font-medium transition-colors"
                  >
                    <Icon className="h-[1.3rem] w-[1.3rem] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </nav>

            <div
              style={{
                borderColor: theme.pillBorder,
                backgroundColor: surface === 'light' ? '#F0FDF4' : 'rgba(22, 163, 74, 0.16)',
                color: surface === 'light' ? '#15803D' : '#86EFAC',
              }}
              className="mt-auto flex items-center gap-[0.6rem] rounded-full border px-[0.9rem] py-[0.45rem] text-[1.05rem] font-medium"
            >
              <span className="h-[0.65rem] w-[0.65rem] rounded-full bg-[#16A34A]" aria-hidden="true" />
              <span className="truncate">Connected · v0.1.0</span>
            </div>
          </aside>

          {/* Main Interactive KRYTH Panel */}
          <div className="flex min-w-0 flex-col">
            {/* Top Bar with Breadcrumbs + Adaptive Surface Theme Switcher */}
            <div
              style={{
                backgroundColor: theme.topbarBg,
                borderColor: theme.sidebarBorder,
                color: theme.topbarText,
              }}
              className="flex h-[4.9rem] shrink-0 items-center justify-between gap-[1rem] border-b px-[1.5rem] transition-colors duration-200 max-[560px]:px-[1rem]"
            >
              <div
                style={{ color: theme.topbarMuted }}
                className="flex min-w-0 items-center gap-[0.55rem] truncate text-[1.15rem]"
              >
                <span className="truncate font-mono text-[1.1rem]">{preset.breadcrumb}</span>
                <span aria-hidden="true">/</span>
                <strong style={{ color: theme.topbarText }} className="truncate font-semibold">
                  {preset.title}
                </strong>
              </div>

              {/* Adaptive KRYTH Panel Palette Switcher */}
              <div className="flex shrink-0 items-center gap-[0.8rem]">
                <div
                  role="group"
                  aria-label="Switch KRYTH panel color theme"
                  style={{
                    borderColor: theme.pillBorder,
                    backgroundColor: surface === 'light' ? '#F2F3F5' : 'rgba(255,255,255,0.08)',
                  }}
                  className="inline-flex items-center gap-[0.3rem] rounded-full border p-[0.25rem]"
                >
                  {(['light', 'cobalt', 'obsidian'] as PanelSurface[]).map((mode) => {
                    const isSelected = surface === mode;
                    const cfg = SURFACE_THEMES[mode];
                    return (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSurface(mode)}
                        style={{
                          backgroundColor: isSelected
                            ? surface === 'light'
                              ? '#FFFFFF'
                              : '#165DFF'
                            : 'transparent',
                          color: isSelected
                            ? surface === 'light'
                              ? '#111827'
                              : '#FFFFFF'
                            : theme.topbarMuted,
                        }}
                        className={`inline-flex items-center gap-[0.45rem] rounded-full px-[0.9rem] py-[0.3rem] text-[1.05rem] font-medium transition-colors ${
                          isSelected && surface === 'light'
                            ? 'border border-[#D0D4DC] shadow-2xs'
                            : ''
                        }`}
                      >
                        <span
                          style={{
                            backgroundColor: cfg.swatch,
                            borderColor: mode === 'light' ? '#D0D4DC' : 'rgba(255,255,255,0.45)',
                          }}
                          className="h-[0.85rem] w-[0.85rem] rounded-full border"
                          aria-hidden="true"
                        />
                        <span className="max-[560px]:hidden">{cfg.label}</span>
                      </button>
                    );
                  })}
                </div>

                <span
                  style={{
                    backgroundColor: surface === 'light' ? '#EEF4FF' : 'rgba(22, 93, 255, 0.25)',
                    color: surface === 'light' ? '#165DFF' : '#93C5FD',
                    borderColor: surface === 'light' ? '#D6E4FF' : 'rgba(96, 165, 250, 0.35)',
                  }}
                  className="hidden h-[2.7rem] items-center gap-[0.45rem] rounded-full border px-[1rem] text-[1.08rem] font-medium min-[700px]:inline-flex"
                >
                  <ShieldCheck className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
                  <span>Reasoning</span>
                </span>
              </div>
            </div>

            {/* Adaptive Dot-Grid Workflow & Inspector Area */}
            <div ref={canvasAreaRef} className={`${theme.dotGridClass} relative min-h-0 flex-1 overflow-hidden`}>
              {/* Floating Action Strip */}
              <div
                style={{
                  backgroundColor: theme.floatingBarBg,
                  borderColor: theme.cardBorder,
                  color: theme.floatingBarText,
                }}
                className="relative z-20 mx-[1.4rem] mt-[1.1rem] flex items-center justify-between gap-[0.8rem] border px-[1.3rem] py-[0.75rem] shadow-[0_2px_10px_rgba(0,0,0,0.06)] max-[560px]:mx-[0.9rem] max-[560px]:px-[0.9rem]"
              >
                <div className="flex min-w-0 items-center gap-[0.8rem]">
                  <button
                    type="button"
                    onClick={resetWorkflow}
                    aria-label="Reset KRYTH workflow layout"
                    className="inline-flex min-w-0 items-center gap-[0.55rem] text-[1.2rem] font-medium"
                  >
                    <ArrowLeft className="h-[1.3rem] w-[1.3rem] shrink-0 opacity-65" aria-hidden="true" />
                    <span className="truncate">{preset.title}</span>
                  </button>
                  <span
                    style={{
                      backgroundColor: published ? '#16A34A' : surface === 'light' ? '#EEF4FF' : 'rgba(22,93,255,0.28)',
                      color: published ? '#FFFFFF' : surface === 'light' ? '#165DFF' : '#93C5FD',
                    }}
                    className="shrink-0 rounded-full px-[0.8rem] py-[0.18rem] font-mono text-[0.92rem] font-semibold tracking-[0.04em]"
                  >
                    {published ? 'ACTIVE' : 'READY'}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-[0.8rem]">
                  <span className="hidden items-center gap-[0.4rem] text-[1.08rem] text-[#16A34A] sm:inline-flex">
                    <RefreshCw className={`h-[1.1rem] w-[1.1rem] ${saveStatus === 'saving' ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>{saveStatus === 'saving' ? 'Syncing…' : 'Shadow-Git synced'}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setSaveStatus('saving');
                      window.setTimeout(() => setSaveStatus('saved'), 450);
                    }}
                    style={{
                      borderColor: theme.pillBorder,
                      color: theme.floatingBarText,
                    }}
                    className="hidden rounded-full border px-[1.1rem] py-[0.4rem] text-[1.08rem] font-medium hover:opacity-80 sm:inline-flex"
                  >
                    Snapshot
                  </button>

                  <button
                    type="button"
                    onClick={() => setPublished((p) => !p)}
                    className={`inline-flex items-center gap-[0.4rem] rounded-full px-[1.3rem] py-[0.4rem] text-[1.08rem] font-medium text-white transition-colors ${
                      published ? 'bg-[#16A34A]' : 'bg-[#165DFF] hover:bg-[#0E4FD8]'
                    }`}
                  >
                    {published ? (
                      <>
                        <span>Applied</span>
                        <Check className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
                      </>
                    ) : (
                      <span>Run Guard</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Right-hand KRYTH Inspector Panel (hidden <=900px) */}
              {rightOpen && (
                <div
                  style={{
                    backgroundColor: theme.inspectorBg,
                    borderColor: theme.cardBorder,
                    color: theme.cardText,
                  }}
                  className="absolute top-[5.8rem] right-[1.4rem] z-20 w-[19.2rem] border p-[1.15rem] shadow-[0_6px_20px_rgba(0,0,0,0.08)] transition-colors duration-200 max-[900px]:hidden"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-[0.65rem]">
                      <span className="flex h-[2.2rem] w-[2.2rem] items-center justify-center rounded-full bg-[#165DFF] text-white">
                        <FileCode2 className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
                      </span>
                      <span className="text-[1.22rem] font-medium">{preset.inspectorTitle}</span>
                    </div>
                    <button
                      type="button"
                      aria-label="Close inspector panel"
                      onClick={() => setRightOpen(false)}
                      className="opacity-60 hover:opacity-100"
                    >
                      <X className="h-[1.25rem] w-[1.25rem]" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-[1rem] space-y-[0.85rem]">
                    <div
                      style={{
                        backgroundColor: theme.inspectorFieldBg,
                        borderColor: theme.pillBorder,
                      }}
                      className="flex items-center justify-between border px-[0.85rem] py-[0.65rem] font-mono text-[1rem]"
                    >
                      <span className="truncate">{preset.inspectorField}</span>
                      <Pencil className="h-[1.05rem] w-[1.05rem] shrink-0 opacity-65" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="mb-[0.35rem] text-[1rem] opacity-65">Next Verified Step</div>
                      <div
                        style={{
                          backgroundColor: theme.inspectorFieldBg,
                          borderColor: theme.pillBorder,
                        }}
                        className="flex items-center justify-between border px-[0.85rem] py-[0.65rem] text-[1.05rem]"
                      >
                        <span className="truncate">{preset.nextStep}</span>
                        <ChevronDown className="h-[1.15rem] w-[1.15rem] shrink-0 opacity-65" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Drag hint + Undo/Zoom controls */}
              {!hasDraggedOnce && (
                <div
                  style={{
                    backgroundColor: surface === 'light' ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.78)',
                    borderColor: theme.pillBorder,
                    color: theme.floatingBarText,
                  }}
                  className="pointer-events-none absolute top-[5.15rem] left-[1.6rem] z-10 inline-flex items-center gap-[0.45rem] border px-[0.75rem] py-[0.25rem] text-[1.02rem]"
                >
                  <Move className="h-[1.05rem] w-[1.05rem]" aria-hidden="true" />
                  <span>Drag the steps</span>
                </div>
              )}

              <div
                style={{
                  backgroundColor: theme.floatingBarBg,
                  borderColor: theme.cardBorder,
                  color: theme.floatingBarText,
                }}
                className="absolute bottom-[5.8rem] left-[1.6rem] z-20 flex items-center gap-[0.4rem] rounded-full border px-[0.8rem] py-[0.4rem] shadow-xs"
              >
                <button
                  type="button"
                  onClick={resetWorkflow}
                  aria-label="Reset workflow layout"
                  className="p-[0.25rem] opacity-75 hover:opacity-100"
                >
                  <RotateCcw className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                </button>
                <span style={{ backgroundColor: theme.pillBorder }} className="h-[1.1rem] w-px" />
                <button
                  type="button"
                  onClick={resetWorkflow}
                  aria-label="Re-center workflow zoom"
                  className="p-[0.25rem] opacity-55 hover:opacity-100"
                >
                  <RotateCw className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                </button>
              </div>

              <div
                style={{
                  backgroundColor: theme.floatingBarBg,
                  borderColor: theme.cardBorder,
                  color: theme.floatingBarText,
                }}
                className="absolute bottom-[5.8rem] left-[45%] z-20 flex items-center gap-[0.8rem] rounded-full border px-[1rem] py-[0.4rem] text-[1.12rem] font-medium shadow-xs max-[560px]:hidden"
              >
                <button
                  type="button"
                  aria-label="Zoom out workflow"
                  onClick={() => setZoomPct((z) => Math.max(60, z - 10))}
                  className="px-[0.25rem] opacity-75 hover:opacity-100"
                >
                  −
                </button>
                <span className="w-[3.4rem] text-center font-mono tabular-nums">{zoomPct}%</span>
                <button
                  type="button"
                  aria-label="Zoom in workflow"
                  onClick={() => setZoomPct((z) => Math.min(110, z + 10))}
                  className="px-[0.25rem] opacity-75 hover:opacity-100"
                >
                  +
                </button>
              </div>

              {/* Scaled Draggable KRYTH Nodes + Marching Connectors */}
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
                    d={buildCurve(planOutX, planOutY, gateInX, gateInY)}
                    fill="none"
                    stroke={theme.connectorStroke}
                    strokeWidth="2"
                    strokeDasharray="6 4"
                    className="fm-march"
                  />
                  <path
                    d={buildCurve(planOutX, planOutY, verifyInX, verifyInY)}
                    fill="none"
                    stroke={theme.connectorStroke}
                    strokeWidth="2"
                    strokeDasharray="6 4"
                    className="fm-march"
                  />
                </svg>

                {/* Step 1: Plan & Read Card (KRYTH Blue tint header, zero purple!) */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Plan and Read step — drag to reposition"
                  onPointerDown={(e) => handleStepPointerDown(e, 'plan')}
                  onPointerMove={handleStepPointerMove}
                  onPointerUp={handleStepPointerUp}
                  style={{
                    left: `${nodes.plan.x}px`,
                    top: `${nodes.plan.y}px`,
                    backgroundColor: theme.cardBg,
                    color: theme.cardText,
                    borderColor: draggingId === 'plan' ? '#165DFF' : theme.cardBorder,
                  }}
                  className={`absolute w-[178px] cursor-grab border transition-colors active:cursor-grabbing ${
                    draggingId === 'plan'
                      ? 'ring-2 ring-[#165DFF]/45 shadow-[0_14px_32px_rgba(0,0,0,0.22)]'
                      : 'shadow-[0_4px_14px_rgba(0,0,0,0.08)]'
                  }`}
                >
                  <div
                    style={{
                      backgroundColor: surface === 'light' ? '#EEF4FF' : 'rgba(22, 93, 255, 0.28)',
                      color: surface === 'light' ? '#165DFF' : '#93C5FD',
                    }}
                    className="flex items-center justify-between px-2.5 py-1 text-[10px] font-semibold"
                  >
                    <span>Plan &amp; Read</span>
                    <MoreVertical className="h-3 w-3" aria-hidden="true" />
                  </div>
                  <div className="px-2.5 py-2 text-[11px] font-medium">
                    {preset.planLabel}
                  </div>
                </div>

                {/* Step 2: Semantic Approval Gate Pill */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Approval gate step — drag to reposition"
                  onPointerDown={(e) => handleStepPointerDown(e, 'gate')}
                  onPointerMove={handleStepPointerMove}
                  onPointerUp={handleStepPointerUp}
                  style={{
                    left: `${nodes.gate.x}px`,
                    top: `${nodes.gate.y}px`,
                    backgroundColor: theme.cardBg,
                    color: theme.cardText,
                    borderColor: draggingId === 'gate' ? '#165DFF' : theme.cardBorder,
                  }}
                  className={`absolute inline-flex cursor-grab items-center gap-2 rounded-full border px-3 py-2 text-[11px] font-medium transition-colors active:cursor-grabbing ${
                    draggingId === 'gate'
                      ? 'ring-2 ring-[#165DFF]/45 shadow-[0_14px_32px_rgba(0,0,0,0.22)]'
                      : 'shadow-[0_4px_14px_rgba(0,0,0,0.08)]'
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#DC2626] text-white">
                    <OctagonX className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>{preset.gateLabel}</span>
                </div>

                {/* Step 3: Verify Diff Card (Emerald verified strip) */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Verify Diff step — drag to reposition"
                  onPointerDown={(e) => handleStepPointerDown(e, 'verify')}
                  onPointerMove={handleStepPointerMove}
                  onPointerUp={handleStepPointerUp}
                  style={{
                    left: `${nodes.verify.x}px`,
                    top: `${nodes.verify.y}px`,
                    backgroundColor: theme.cardBg,
                    color: theme.cardText,
                    borderColor: draggingId === 'verify' ? '#165DFF' : theme.cardBorder,
                  }}
                  className={`absolute w-[184px] cursor-grab border transition-colors active:cursor-grabbing ${
                    draggingId === 'verify'
                      ? 'ring-2 ring-[#165DFF]/45 shadow-[0_14px_32px_rgba(0,0,0,0.22)]'
                      : 'shadow-[0_4px_14px_rgba(0,0,0,0.08)]'
                  }`}
                >
                  <div
                    style={{
                      backgroundColor: surface === 'light' ? '#F0FDF4' : 'rgba(22, 163, 74, 0.25)',
                      color: surface === 'light' ? '#15803D' : '#86EFAC',
                    }}
                    className="flex items-center justify-between px-2.5 py-1 text-[10px] font-semibold"
                  >
                    <span>Verify Check</span>
                    <MoreVertical className="h-3 w-3" aria-hidden="true" />
                  </div>
                  <div className="px-2.5 py-2 text-[11px] font-medium">
                    {preset.verifyLabel}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cursor-Driven WebGL Grass Hills Layer */}
      <GrassHillsCanvas cursorNormX={cursorNorm.x} cursorNormY={cursorNorm.y} />

      {/* KRYTH Runtime Capabilities Marquee over the grass */}
      <div
        style={{
          maskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
        className="pointer-events-none absolute inset-x-0 bottom-[4.4rem] z-30 overflow-hidden"
      >
        <div className="fm-marquee-track items-center gap-[7.6rem] pr-[7.6rem]">
          {[...KRYTH_CAPABILITIES, ...KRYTH_CAPABILITIES, ...KRYTH_CAPABILITIES].map((cap, idx) => (
            <div key={`${cap.name}-${idx}`} className="inline-flex shrink-0 items-center gap-[1rem] text-white/95">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-[2.2rem] w-[2.2rem]" aria-hidden="true">
                <path d={cap.glyph} />
              </svg>
              <span className="text-[2.2rem] font-semibold tracking-[-0.03em]">{cap.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
