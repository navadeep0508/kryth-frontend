import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { FileCode2, GitBranch, Layers, MoreVertical, ShieldCheck } from 'lucide-react';

const CARD_HILL_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_011352_4b303e86-b02b-4b54-b032-b156a30b93df.png&w=1600&q=88';

const CARD_GRASS_CLOSEUP_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_011418_dc4d707b-fbde-44d3-8e67-c8d60191cc44.png&w=1800&q=88';

type TelemetryFilter = 'all' | 'path' | 'conpty';

const TELEMETRY_MODES: Record<
  TelemetryFilter,
  {
    label: string;
    metricName: string;
    accentColor: string;
    lineStroke: string;
    unit: string;
    minVal: number;
    maxVal: number;
    restVal: number;
    minPct: number;
    maxPct: number;
    restPct: number;
  }
> = {
  all: {
    label: 'All Guards',
    metricName: 'Verification Check Trend',
    accentColor: '#4ADE80',
    lineStroke: '#FFFFFF',
    unit: 'checks',
    minVal: 38,
    maxVal: 260,
    restVal: 124,
    minPct: 4,
    maxPct: 27,
    restPct: 18,
  },
  path: {
    label: 'Path Boundary',
    metricName: 'Canonical Path Validations',
    accentColor: '#60A5FA',
    lineStroke: '#93C5FD',
    unit: 'guards',
    minVal: 42,
    maxVal: 310,
    restVal: 168,
    minPct: 6,
    maxPct: 32,
    restPct: 22,
  },
  conpty: {
    label: 'ConPTY Shell',
    metricName: 'Supervised Command Runs',
    accentColor: '#FBBF24',
    lineStroke: '#FDE68A',
    unit: 'runs',
    minVal: 19,
    maxVal: 184,
    restVal: 96,
    minPct: 5,
    maxPct: 24,
    restPct: 15,
  },
};

function evalCurveY(t: number): number {
  const clampT = Math.max(0, Math.min(1, t));
  return 186 - clampT * 144 - Math.sin(clampT * Math.PI * 1.65) * 18;
}

function buildSplinePaths() {
  const pts: string[] = [];
  const N = 48;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    pts.push(`${(t * 600).toFixed(1)},${evalCurveY(t).toFixed(1)}`);
  }
  const linePath = `M ${pts.join(' L ')}`;
  const areaPath = `${linePath} L 600,220 L 0,220 Z`;
  return { linePath, areaPath };
}

const { linePath: CURVE_LINE_PATH, areaPath: CURVE_AREA_PATH } = buildSplinePaths();

export function UseCasesSection() {
  // === CARD 1: SHADOW-GIT & CODE DIFF PHYSICS TOY ===
  const card1Ref = useRef<HTMLDivElement>(null);
  const [discPositions, setDiscPositions] = useState({
    ax: 13.5,
    ay: 10.2,
    bx: 23.4,
    by: 17.5,
  });
  const physRef = useRef({
    ax: 13.5,
    ay: 10.2,
    vxA: 0,
    vyA: 0,
    bx: 23.4,
    by: 17.5,
    vxB: 0,
    vyB: 0,
    homeAx: 13.5,
    homeAy: 10.2,
    homeBx: 23.4,
    homeBy: 17.5,
    rodLen: 12.3,
    grabbed: null as 'A' | 'B' | null,
    cursorActive: false,
    cursorRemX: 18,
    cursorRemY: 14,
  });
  const [card1Parallax, setCard1Parallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const stepPhysics = () => {
      const p = physRef.current;
      const kHome = 0.032;
      const damping = 0.88;

      if (p.grabbed !== 'A') {
        p.vxA += (p.homeAx - p.ax) * kHome;
        p.vyA += (p.homeAy - p.ay) * kHome;
      }
      if (p.grabbed !== 'B') {
        p.vxB += (p.homeBx - p.bx) * kHome;
        p.vyB += (p.homeBy - p.by) * kHome;
      }

      if (p.cursorActive && !p.grabbed) {
        const dCA = Math.hypot(p.cursorRemX - p.ax, p.cursorRemY - p.ay);
        if (dCA < 20 && dCA > 0.1) {
          const pull = (1 - dCA / 20) * 0.22;
          p.vxA += ((p.cursorRemX - p.ax) / dCA) * pull;
          p.vyA += ((p.cursorRemY - p.ay) / dCA) * pull;
        }
        const dCB = Math.hypot(p.cursorRemX - p.bx, p.cursorRemY - p.by);
        if (dCB < 20 && dCB > 0.1) {
          const pull = (1 - dCB / 20) * 0.22;
          p.vxB += ((p.cursorRemX - p.bx) / dCB) * pull;
          p.vyB += ((p.cursorRemY - p.by) / dCB) * pull;
        }
      }

      if (p.grabbed !== 'A') {
        p.vxA *= damping;
        p.vyA *= damping;
        p.ax += p.vxA;
        p.ay += p.vyA;
      }
      if (p.grabbed !== 'B') {
        p.vxB *= damping;
        p.vyB *= damping;
        p.bx += p.vxB;
        p.by += p.vyB;
      }

      for (let iter = 0; iter < 4; iter++) {
        const dx = p.bx - p.ax;
        const dy = p.by - p.ay;
        const dist = Math.hypot(dx, dy) || 0.001;
        const diff = (dist - p.rodLen) / dist;
        if (p.grabbed === 'A') {
          p.bx -= dx * diff;
          p.by -= dy * diff;
        } else if (p.grabbed === 'B') {
          p.ax += dx * diff;
          p.ay += dy * diff;
        } else {
          p.ax += dx * diff * 0.5;
          p.ay += dy * diff * 0.5;
          p.bx -= dx * diff * 0.5;
          p.by -= dy * diff * 0.5;
        }
      }

      setDiscPositions({ ax: p.ax, ay: p.ay, bx: p.bx, by: p.by });
      rafId = requestAnimationFrame(stepPhysics);
    };
    rafId = requestAnimationFrame(stepPhysics);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const toRem = (px: number) => {
    const rootFs = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
    return px / rootFs;
  };

  const handleCard1PointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = card1Ref.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setCard1Parallax({ x: (0.5 - nx) * 3.2, y: (0.5 - ny) * 1.4 });

    const rx = toRem(e.clientX - rect.left);
    const ry = toRem(e.clientY - rect.top);
    const p = physRef.current;
    p.cursorActive = true;
    p.cursorRemX = rx;
    p.cursorRemY = ry;

    if (p.grabbed === 'A') {
      p.vxA = (rx - p.ax) * 0.4;
      p.vyA = (ry - p.ay) * 0.4;
      p.ax = Math.max(5, Math.min(36, rx));
      p.ay = Math.max(5, Math.min(26, ry));
    } else if (p.grabbed === 'B') {
      p.vxB = (rx - p.bx) * 0.4;
      p.vyB = (ry - p.by) * 0.4;
      p.bx = Math.max(5, Math.min(36, rx));
      p.by = Math.max(5, Math.min(26, ry));
    }
  };

  const handleCard1PointerLeave = () => {
    physRef.current.cursorActive = false;
    physRef.current.grabbed = null;
    setCard1Parallax({ x: 0, y: 0 });
  };

  // === CARD 2: WEBVIEW2 & APPROVAL PIPELINE WITH KRYTH FOLLOWER ===
  const card2Ref = useRef<HTMLDivElement>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [idlePulseStep, setIdlePulseStep] = useState(0);
  const [card2Parallax, setCard2Parallax] = useState({ x: 0, y: 0 });
  const [followerPos, setFollowerPos] = useState({ x: 46, y: 37 });
  const followerTargetRef = useRef({ x: 46, y: 37, inside: false });

  useEffect(() => {
    const id = window.setInterval(() => {
      setIdlePulseStep((s) => (s + 1) % 3);
    }, 1400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let cx = 46;
    let cy = 37;
    const loop = () => {
      const tgt = followerTargetRef.current;
      cx += (tgt.x - cx) * 0.1;
      cy += (tgt.y - cy) * 0.1;
      setFollowerPos({ x: cx, y: cy });
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleCard2PointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = card2Ref.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setCard2Parallax({ x: (0.5 - nx) * 3.2, y: (0.5 - ny) * 1.4 });
    followerTargetRef.current = {
      x: Math.max(12, Math.min(82, nx * 100)),
      y: Math.max(16, Math.min(41, ny * 100)),
      inside: true,
    };
  };

  const handleCard2PointerLeave = () => {
    setHoveredStep(null);
    setCard2Parallax({ x: 0, y: 0 });
    followerTargetRef.current = { x: 46, y: 37, inside: false };
  };

  const badgeText =
    hoveredStep === 0 ? 'dom tree read' : hoveredStep === 2 ? 'guard verified' : 'patch ready';

  // === CARD 3: COLOR-ADAPTIVE TELEMETRY SPLINE PANEL ===
  const card3Ref = useRef<HTMLDivElement>(null);
  const [telemetryMode, setTelemetryMode] = useState<TelemetryFilter>('all');
  const [curveT, setCurveT] = useState(0.56);
  const [card3Hovering, setCard3Hovering] = useState(false);
  const [card3Parallax, setCard3Parallax] = useState({ x: 0, y: 0 });

  const handleCard3PointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = card3Ref.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setCard3Parallax({ x: (0.5 - nx) * 3.2, y: (0.5 - ny) * 1.4 });
    const localT = Math.max(0.04, Math.min(0.96, (nx - 0.34) / 0.62));
    if (nx >= 0.3) {
      setCard3Hovering(true);
      setCurveT(localT);
    }
  };

  const handleCard3PointerLeave = () => {
    setCard3Hovering(false);
    setCurveT(0.56);
    setCard3Parallax({ x: 0, y: 0 });
  };

  const activeTelemetry = TELEMETRY_MODES[telemetryMode];
  const dotX = curveT * 600;
  const dotY = evalCurveY(curveT);
  const metricCount = card3Hovering
    ? Math.round(activeTelemetry.minVal + curveT * (activeTelemetry.maxVal - activeTelemetry.minVal))
    : activeTelemetry.restVal;
  const convPct = card3Hovering
    ? Math.round(activeTelemetry.minPct + curveT * (activeTelemetry.maxPct - activeTelemetry.minPct))
    : activeTelemetry.restPct;

  // Rod geometry in rems for Card 1
  const rodDx = discPositions.bx - discPositions.ax;
  const rodDy = discPositions.by - discPositions.ay;
  const rodDist = Math.hypot(rodDx, rodDy);
  const rodAngle = (Math.atan2(rodDy, rodDx) * 180) / Math.PI;

  return (
    <section
      id="use-cases"
      className="bg-white px-[4.4rem] pt-[9.3rem] pb-[9rem] text-[#111827] max-[900px]:px-[2.4rem] max-[900px]:py-[6.5rem]"
    >
      <div className="mx-auto max-w-[136rem]">
        {/* Crisp KRYTH pill badge */}
        <div className="inline-flex h-[3.6rem] items-center gap-[1rem] rounded-full bg-[#F2F3F5] pl-[0.4rem] pr-[1.6rem]">
          <span className="flex h-[2.8rem] w-[2.8rem] items-center justify-center rounded-full bg-[#165DFF] text-white">
            <Layers className="h-[1.4rem] w-[1.4rem]" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="text-[1.15rem] font-semibold tracking-[0.06em] text-[#111827]">
            USE CASES
          </span>
        </div>

        {/* Bottom-aligned Header Row */}
        <div className="mt-[2.8rem] flex flex-col justify-between gap-[3rem] min-[901px]:flex-row min-[901px]:items-end">
          <h2 className="font-editorial text-[5.4rem] leading-[0.98] text-[#111827] max-[560px]:text-[4.2rem]">
            One agent for
            <br />
            every local workflow
          </h2>
          <p className="max-w-[46.8rem] text-[2.15rem] leading-[1.35] text-[#454D5F]">
            KRYTH pairs an inspectable Python runtime with isolated ConPTY shells, Shadow-Git checkpoints, and WebView2 tabs.
          </p>
        </div>

        {/* Cards Grid (Row 1 = 49.8 : 84.2 across Deep Cobalt & KRYTH Blue; Row 2 = Obsidian Cobalt Split) */}
        <div className="mt-[5.2rem] grid grid-cols-1 gap-[2.1rem] min-[901px]:grid-cols-[49.8fr_84.2fr]">
          {/* CARD 1: CODE EDITING & SHADOW-GIT PHYSICS TOY */}
          <div
            ref={card1Ref}
            onPointerMove={handleCard1PointerMove}
            onPointerLeave={handleCard1PointerLeave}
            style={{
              background: 'linear-gradient(180deg, #0D2E8C 0%, #103299 75%, #12319E 100%)',
            }}
            className="fm-card-dots relative h-[44.6rem] overflow-hidden p-[3.2rem] text-white select-none"
          >
            {/* Subtle monospace surface tag */}
            <div className="relative z-20 inline-flex items-center gap-[0.6rem] rounded-full border border-white/22 bg-white/10 px-[1rem] py-[0.35rem] font-mono text-[1.05rem] text-white/90">
              <span className="h-[0.55rem] w-[0.55rem] rounded-full bg-[#4ADE80]" aria-hidden="true" />
              <span>base_sha · resolve_path()</span>
            </div>

            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 500 446"
              fill="none"
            >
              <circle cx="250" cy="180" r="135" stroke="rgba(255,255,255,0.18)" strokeDasharray="4 4" />
              <circle cx="250" cy="180" r="210" stroke="rgba(255,255,255,0.12)" />
            </svg>

            {/* Physics-coupled discs + rigid connecting rod */}
            <div className="relative h-[23.5rem] w-full">
              <div
                aria-hidden="true"
                style={{
                  left: `${discPositions.ax}rem`,
                  top: `${discPositions.ay}rem`,
                  width: `${rodDist}rem`,
                  transform: `rotate(${rodAngle}deg)`,
                  transformOrigin: '0 50%',
                }}
                className="pointer-events-none absolute h-[0.7rem] -translate-y-1/2 bg-white shadow-sm"
              />

              {/* Disc A: 9.6rem white disc — Code Patch Engine */}
              <button
                type="button"
                aria-label="Grab and fling Code Patch disc"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // Ignore
                  }
                  physRef.current.grabbed = 'A';
                }}
                onPointerUp={() => {
                  physRef.current.grabbed = null;
                }}
                style={{
                  left: `${discPositions.ax}rem`,
                  top: `${discPositions.ay}rem`,
                }}
                className="absolute flex h-[9.6rem] w-[9.6rem] -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full bg-white text-[#165DFF] shadow-[0_14px_34px_rgba(0,0,0,0.32)] active:cursor-grabbing"
              >
                <FileCode2 className="h-[3.6rem] w-[3.6rem]" strokeWidth={1.75} aria-hidden="true" />
              </button>

              {/* Disc B: 7.4rem frosted KRYTH disc — Shadow-Git + Path Guard */}
              <button
                type="button"
                aria-label="Grab and fling Shadow-Git checkpoint disc"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // Ignore
                  }
                  physRef.current.grabbed = 'B';
                }}
                onPointerUp={() => {
                  physRef.current.grabbed = null;
                }}
                style={{
                  left: `${discPositions.bx}rem`,
                  top: `${discPositions.by}rem`,
                }}
                className="absolute flex h-[7.4rem] w-[7.4rem] -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full border-2 border-[#165DFF] bg-[#EEF4FF] text-[#111827] shadow-[0_14px_34px_rgba(0,0,0,0.32)] active:cursor-grabbing"
              >
                <div className="relative flex items-center gap-[0.2rem]">
                  <GitBranch className="h-[2.3rem] w-[2.3rem] text-[#165DFF]" strokeWidth={2} aria-hidden="true" />
                  <ShieldCheck className="h-[2.1rem] w-[2.1rem] text-[#16A34A]" strokeWidth={2} aria-hidden="true" />
                </div>
              </button>
            </div>

            {/* Centred Copy */}
            <div className="relative z-20 mx-auto max-w-[35rem] text-center">
              <h3 className="text-[2.5rem] font-medium tracking-[-0.02em] text-white">
                Code Editing &amp; Shadow-Git
              </h3>
              <p className="mt-[0.8rem] text-[1.65rem] leading-[1.35] text-white/82">
                Path-bounded diffs coupled directly to automatic pre-write checkpoints.
              </p>
            </div>

            {/* Parallax Grass Image fading into card base */}
            <div
              aria-hidden="true"
              style={{ transform: `translate3d(${card1Parallax.x}rem, ${card1Parallax.y}rem, 0)` }}
              className="pointer-events-none absolute inset-x-[-2rem] bottom-[-1rem] z-10 h-[15rem]"
            >
              <img
                src={CARD_HILL_URL}
                alt=""
                className="h-full w-full object-cover object-top"
                style={{
                  maskImage: 'linear-gradient(to bottom, transparent 0%, black 48%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 48%)',
                }}
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[5.5rem] bg-gradient-to-t from-[#12319E] to-transparent"
            />
          </div>

          {/* CARD 2: WEBVIEW2 & GATE ROUTING (KRYTH Blue Accent Panel with Color-Coded Step Strips) */}
          <div
            ref={card2Ref}
            onPointerMove={handleCard2PointerMove}
            onPointerLeave={handleCard2PointerLeave}
            style={{
              background: 'linear-gradient(180deg, #165DFF 0%, #1143BA 62%, #12319E 100%)',
            }}
            className="fm-card-dots relative h-[44.6rem] overflow-hidden p-[3.2rem] text-white select-none"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[2.4rem] right-[2.4rem] h-[12rem] w-[20rem] border border-white/18"
            />

            {/* Row of 3 color-coded KRYTH pipeline step panels */}
            <div className="relative z-20 -ml-[3.5rem] mt-[1rem] flex items-center gap-0 overflow-visible max-[560px]:-ml-[1.2rem]">
              {/* Step 1: Read */}
              <div
                onMouseEnter={() => setHoveredStep(0)}
                onMouseLeave={() => setHoveredStep(null)}
                style={{
                  transform: hoveredStep === 0 ? 'translateY(-0.4rem)' : 'translateY(0)',
                }}
                className={`w-[22rem] shrink-0 border p-[1.3rem] backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 max-[560px]:w-[16rem] ${
                  hoveredStep === 0
                    ? 'border-white/75 bg-white text-[#111827]'
                    : 'border-white/28 bg-[#0C256D]/55 text-white'
                }`}
              >
                <div className="flex items-center justify-between text-[1.08rem]">
                  <span
                    className={`rounded-full px-[0.7rem] py-[0.15rem] font-mono text-[0.95rem] font-semibold ${
                      hoveredStep === 0 ? 'bg-[#EEF4FF] text-[#165DFF]' : 'bg-white/15 text-[#BFDBFE]'
                    }`}
                  >
                    Read · DOM
                  </span>
                  <MoreVertical className="h-[1.2rem] w-[1.2rem] opacity-70" aria-hidden="true" />
                </div>
                <div className="mt-[0.8rem] text-[1.35rem] font-medium">
                  Inspect repo &amp; DOM
                </div>
              </div>

              {/* Pulse Connector 1 */}
              <div aria-hidden="true" className="relative h-[2px] w-[4.2rem] shrink-0 bg-white/30 max-[560px]:w-[2.2rem]">
                <span
                  className={`absolute inset-y-0 left-0 w-full bg-white transition-opacity duration-300 ${
                    hoveredStep === 1 || (hoveredStep === null && idlePulseStep === 0)
                      ? 'opacity-95'
                      : 'opacity-0'
                  }`}
                />
              </div>

              {/* Step 2: Capture */}
              <div
                onMouseEnter={() => setHoveredStep(1)}
                onMouseLeave={() => setHoveredStep(null)}
                style={{
                  transform: hoveredStep === 1 ? 'translateY(-0.4rem)' : 'translateY(0)',
                }}
                className={`w-[24rem] shrink-0 border p-[1.3rem] backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 max-[560px]:w-[18.5rem] ${
                  hoveredStep === 1
                    ? 'border-white/75 bg-white text-[#111827]'
                    : 'border-white/28 bg-[#0C256D]/55 text-white'
                }`}
              >
                <div className="flex items-center justify-between text-[1.08rem]">
                  <span
                    className={`rounded-full px-[0.7rem] py-[0.15rem] font-mono text-[0.95rem] font-semibold ${
                      hoveredStep === 1 ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-[#16A34A]/30 text-[#BBF7D0]'
                    }`}
                  >
                    WebView2
                  </span>
                  <MoreVertical className="h-[1.2rem] w-[1.2rem] opacity-70" aria-hidden="true" />
                </div>
                <div className="mt-[0.8rem] text-[1.35rem] font-medium">
                  Capture selector &amp; diff
                </div>
              </div>

              {/* Pulse Connector 2 */}
              <div aria-hidden="true" className="relative h-[2px] w-[4.2rem] shrink-0 bg-white/30 max-[560px]:w-[2.2rem]">
                <span
                  className={`absolute inset-y-0 left-0 w-full bg-white transition-opacity duration-300 ${
                    hoveredStep === 2 || (hoveredStep === null && idlePulseStep === 1)
                      ? 'opacity-95'
                      : 'opacity-0'
                  }`}
                />
              </div>

              {/* Step 3: Guard */}
              <div
                onMouseEnter={() => setHoveredStep(2)}
                onMouseLeave={() => setHoveredStep(null)}
                style={{
                  transform: hoveredStep === 2 ? 'translateY(-0.4rem)' : 'translateY(0)',
                }}
                className={`w-[25rem] shrink-0 border p-[1.3rem] backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 max-[560px]:hidden ${
                  hoveredStep === 2
                    ? 'border-white/75 bg-white text-[#111827]'
                    : 'border-white/28 bg-[#0C256D]/55 text-white'
                }`}
              >
                <div className="flex items-center justify-between text-[1.08rem]">
                  <span
                    className={`rounded-full px-[0.7rem] py-[0.15rem] font-mono text-[0.95rem] font-semibold ${
                      hoveredStep === 2 ? 'bg-[#FFFBEB] text-[#B45309]' : 'bg-[#D97706]/35 text-[#FDE68A]'
                    }`}
                  >
                    Approve Gate
                  </span>
                  <MoreVertical className="h-[1.2rem] w-[1.2rem] opacity-70" aria-hidden="true" />
                </div>
                <div className="mt-[0.8rem] text-[1.35rem] font-medium">
                  Verify patch &amp; bounds
                </div>
                <div className="mt-[1rem] flex flex-wrap gap-[0.5rem]">
                  {['tab_id', 'path', 'sha', 'gate'].map((tag) => (
                    <span
                      key={tag}
                      className="bg-[#0B0B0F] px-[0.7rem] py-[0.25rem] font-mono text-[1rem] text-white"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Lagging Pointer Arrow + KRYTH Emblem Status Pill */}
            <div
              aria-hidden="true"
              style={{
                left: `${followerPos.x}%`,
                top: `${followerPos.y}%`,
              }}
              className="pointer-events-none absolute z-30 flex -translate-x-1 -translate-y-1 items-start gap-[0.5rem]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M4 3L19 11L12.5 13L10 19.5L4 3Z" fill="#0B0B0F" stroke="#FFFFFF" strokeWidth="1.5" />
              </svg>
              <div className="inline-flex items-center gap-[0.65rem] rounded-full bg-[#0B0B0F] py-[0.35rem] pl-[0.35rem] pr-[1.15rem] text-[1.15rem] font-medium text-white shadow-lg">
                <span className="flex h-[2.1rem] w-[2.1rem] items-center justify-center rounded-full bg-white p-[0.25rem]">
                  <img src="/brand/kryth-logo.png" alt="" className="h-full w-full object-contain" />
                </span>
                <span className="font-mono text-[1.08rem]">{badgeText}</span>
              </div>
            </div>

            {/* Centred Copy */}
            <div className="relative z-20 mx-auto mt-[9.6rem] max-w-[52rem] text-center max-[560px]:mt-[10.4rem]">
              <h3 className="text-[2.5rem] font-medium tracking-[-0.02em] text-white">
                WebView2 &amp; Gate Routing
              </h3>
              <p className="mt-[0.8rem] text-[1.65rem] leading-[1.35] text-white/86">
                Capture live DOM selectors, verify patch hashes, and streamline human approvals across steps.
              </p>
            </div>

            {/* Parallax Grass Hill */}
            <div
              aria-hidden="true"
              style={{ transform: `translate3d(${card2Parallax.x}rem, ${card2Parallax.y}rem, 0)` }}
              className="pointer-events-none absolute inset-x-[-2rem] bottom-[-1rem] z-10 h-[15rem]"
            >
              <img
                src={CARD_HILL_URL}
                alt=""
                className="h-full w-full object-cover object-top"
                style={{
                  maskImage: 'linear-gradient(to bottom, transparent 0%, black 48%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 48%)',
                }}
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[5.5rem] bg-gradient-to-t from-[#12319E] to-transparent"
            />
          </div>

          {/* CARD 3 (FULL WIDTH ROW 2): ADAPTIVE TELEMETRY & GUARD COVERAGE PANEL */}
          <div
            ref={card3Ref}
            onPointerMove={handleCard3PointerMove}
            onPointerLeave={handleCard3PointerLeave}
            style={{
              background: 'linear-gradient(135deg, #091B52 0%, #0D297A 58%, #102D8A 100%)',
            }}
            className="fm-card-dots relative flex h-[44.6rem] flex-col justify-between overflow-hidden p-[4rem] text-white select-none min-[901px]:col-span-2 min-[901px]:flex-row min-[901px]:items-end max-[900px]:h-auto max-[900px]:min-h-[46rem]"
          >
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 1300 446"
              fill="none"
            >
              <circle cx="960" cy="240" r="240" stroke="rgba(255,255,255,0.16)" />
              <rect x="40" y="36" width="320" height="180" stroke="rgba(255,255,255,0.12)" />
            </svg>

            {/* Bottom-Left Title & Copy */}
            <div className="relative z-20 max-w-[38rem] self-end">
              <div className="mb-[1.2rem] inline-flex items-center gap-[0.55rem] rounded-full border border-white/20 bg-white/10 px-[1rem] py-[0.35rem] font-mono text-[1rem] text-white/90">
                <span>LOCAL TELEMETRY · ZERO UPLOAD</span>
              </div>
              <h3 className="text-[2.6rem] font-medium tracking-[-0.02em] text-white">
                Verification &amp; Guard Coverage
              </h3>
              <p className="mt-[0.9rem] text-[1.7rem] leading-[1.35] text-white/84">
                Inspect every workspace mutation, path check, and Shadow-Git snapshot the moment it runs.
              </p>
            </div>

            {/* Right 60% Color-Adaptive Telemetry Chart Panel */}
            <div className="relative z-20 mt-[2rem] w-full border border-white/18 bg-[#081640]/80 p-[2.4rem] backdrop-blur-xs min-[901px]:mt-0 min-[901px]:w-[60%] min-[901px]:self-start">
              <div className="flex flex-wrap items-start justify-between gap-[1.2rem]">
                <div>
                  <div className="text-[1.28rem] font-medium text-white/78">{activeTelemetry.metricName}</div>
                  <div className="mt-[0.35rem] flex items-baseline gap-[1rem]">
                    <span
                      style={{ color: activeTelemetry.accentColor }}
                      className="font-mono text-[3.4rem] font-medium tabular-nums transition-colors duration-200"
                    >
                      +{convPct}%
                    </span>
                    <span className="text-[1.4rem] text-white/88">Verified Confidence</span>
                  </div>
                </div>

                {/* Color-Adaptive Panel Filter Pills */}
                <div
                  role="group"
                  aria-label="Filter verification telemetry signal"
                  className="inline-flex flex-wrap items-center gap-[0.4rem] rounded-full border border-white/20 bg-white/8 p-[0.3rem]"
                >
                  {(['all', 'path', 'conpty'] as TelemetryFilter[]).map((mode) => {
                    const selected = telemetryMode === mode;
                    const cfg = TELEMETRY_MODES[mode];
                    return (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setTelemetryMode(mode)}
                        style={{
                          backgroundColor: selected ? '#FFFFFF' : 'transparent',
                          color: selected ? '#111827' : 'rgba(255,255,255,0.8)',
                        }}
                        className="inline-flex items-center gap-[0.45rem] rounded-full px-[1rem] py-[0.35rem] text-[1.08rem] font-medium transition-colors"
                      >
                        <span
                          style={{ backgroundColor: cfg.accentColor }}
                          className="h-[0.7rem] w-[0.7rem] rounded-full"
                          aria-hidden="true"
                        />
                        <span>{cfg.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="relative mt-[1.4rem] h-[18.5rem] w-full">
                <svg viewBox="0 0 600 220" preserveAspectRatio="none" className="h-full w-full overflow-visible">
                  <defs>
                    <linearGradient id="fm-curve-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={activeTelemetry.accentColor} stopOpacity="0.28" />
                      <stop offset="100%" stopColor={activeTelemetry.accentColor} stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  <path d={CURVE_AREA_PATH} fill="url(#fm-curve-fill)" />
                  <path d={CURVE_LINE_PATH} fill="none" stroke={activeTelemetry.lineStroke} strokeWidth="2.5" />

                  <line
                    x1={dotX}
                    y1={dotY}
                    x2={dotX}
                    y2="220"
                    stroke="rgba(255,255,255,0.55)"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />

                  <circle cx={dotX} cy={dotY} r="13" fill="rgba(255,248,220,0.22)" />
                  <circle cx={dotX} cy={dotY} r="5.5" fill={activeTelemetry.accentColor} stroke="#FFFFFF" strokeWidth="1.5" />
                </svg>

                <div
                  style={{
                    left: `${Math.min(78, Math.max(8, curveT * 100))}%`,
                    top: `${(dotY / 220) * 100}%`,
                  }}
                  className="pointer-events-none absolute -translate-y-1/2 translate-x-[1.6rem] rounded-full bg-white px-[1.2rem] py-[0.45rem] font-mono text-[1.2rem] font-medium text-[#111827] shadow-lg"
                >
                  {metricCount} {activeTelemetry.unit}
                </div>
              </div>
            </div>

            {/* Close-up Pink-Tipped Grass parallax background */}
            <div
              aria-hidden="true"
              style={{ transform: `translate3d(${card3Parallax.x}rem, ${card3Parallax.y}rem, 0)` }}
              className="pointer-events-none absolute inset-x-[-2.4rem] bottom-[-1rem] z-10 h-[18rem]"
            >
              <img
                src={CARD_GRASS_CLOSEUP_URL}
                alt=""
                className="h-full w-full scale-[1.03] object-cover object-top"
                style={{
                  maskImage: 'linear-gradient(to bottom, transparent 0%, black 52%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 52%)',
                }}
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[3rem] bg-gradient-to-l from-[#102D8A] to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[5.5rem] bg-gradient-to-t from-[#102D8A] to-transparent"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
