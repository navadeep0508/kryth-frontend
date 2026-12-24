import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Briefcase, DollarSign, Layers, MoreVertical } from 'lucide-react';

const CARD_HILL_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_011352_4b303e86-b02b-4b54-b032-b156a30b93df.png&w=1600&q=88';

const CARD_GRASS_CLOSEUP_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_011418_dc4d707b-fbde-44d3-8e67-c8d60191cc44.png&w=1800&q=88';

// Spline points evaluated across normalized x in [0, 1] -> y in SVG coordinates (viewBox 0 0 600 220)
function evalCurveY(t: number): number {
  const clampT = Math.max(0, Math.min(1, t));
  // Smooth rising curve from bottom-left (0, 185) up toward (1, 34) with organic wave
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
  // === CARD 1: 2-DISC PHYSICS TOY STATE ===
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

      // Gentle cursor magnetic pull within 20rem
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

      // Enforce fixed 12.3rem rod constraint iteratively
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

  // === CARD 2: WORKFLOW STEPS & LAGGING CURSOR PILL ===
  const card2Ref = useRef<HTMLDivElement>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [idlePulseStep, setIdlePulseStep] = useState(0);
  const [card2Parallax, setCard2Parallax] = useState({ x: 0, y: 0 });
  const [followerPos, setFollowerPos] = useState({ x: 46, y: 42 });
  const followerTargetRef = useRef({ x: 46, y: 42, inside: false });

  useEffect(() => {
    const id = window.setInterval(() => {
      setIdlePulseStep((s) => (s + 1) % 3);
    }, 1400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let cx = 46;
    let cy = 42;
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
      x: Math.max(12, Math.min(86, nx * 100)),
      y: Math.max(18, Math.min(48, ny * 100)),
      inside: true,
    };
  };

  const handleCard2PointerLeave = () => {
    setHoveredStep(null);
    setCard2Parallax({ x: 0, y: 0 });
    followerTargetRef.current = { x: 46, y: 42, inside: false };
  };

  const badgeText =
    hoveredStep === 0 ? 'good flow' : hoveredStep === 2 ? 'approved' : 'ship it';

  // === CARD 3: SPLINE TREND CURVE ===
  const card3Ref = useRef<HTMLDivElement>(null);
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

  const dotX = curveT * 600;
  const dotY = evalCurveY(curveT);
  const leadCount = card3Hovering ? Math.round(38 + curveT * (260 - 38)) : 124;
  const convPct = card3Hovering ? Math.round(4 + curveT * (27 - 4)) : 18;

  // Rod geometry in rems for Card 1
  const rodDx = discPositions.bx - discPositions.ax;
  const rodDy = discPositions.by - discPositions.ay;
  const rodDist = Math.hypot(rodDx, rodDy);
  const rodAngle = (Math.atan2(rodDy, rodDx) * 180) / Math.PI;

  return (
    <section
      id="use-cases"
      className="bg-white px-[4.4rem] pt-[9.3rem] pb-[9rem] text-[#0B0B0F] max-[900px]:px-[2.4rem] max-[900px]:py-[6.5rem]"
    >
      <div className="mx-auto max-w-[136rem]">
        {/* Grey pill tag */}
        <div className="inline-flex h-[3.6rem] items-center gap-[1rem] rounded-full bg-[#EFEFF1] pl-[0.4rem] pr-[1.6rem]">
          <span className="flex h-[2.8rem] w-[2.8rem] items-center justify-center rounded-full bg-[#0B0B0F] text-white">
            <Layers className="h-[1.4rem] w-[1.4rem]" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="text-[1.15rem] font-semibold tracking-[0.06em] text-[#0B0B0F]">
            USE CASES
          </span>
        </div>

        {/* Bottom-aligned Header Row */}
        <div className="mt-[2.8rem] flex flex-col justify-between gap-[3rem] min-[901px]:flex-row min-[901px]:items-end">
          <h2 className="font-editorial text-[5.4rem] leading-[0.98] text-[#0B0B0F] max-[560px]:text-[4.2rem]">
            Automation for
            <br />
            every workflow
          </h2>
          <p className="max-w-[46.8rem] text-[2.15rem] leading-[1.35] text-[#4B5563]">
            KRYTH coordinates code editing, live WebView2 tabs, and supervised checks while maintaining clarity and local control.
          </p>
        </div>

        {/* Cards Grid (gap 2.1rem, Row 1 = 49.8 : 84.2, Row 2 = Full width) */}
        <div className="mt-[5.2rem] grid grid-cols-1 gap-[2.1rem] min-[901px]:grid-cols-[49.8fr_84.2fr]">
          {/* CARD 1: BUSINESS OPERATIONS / DIFFS & SHADOW-GIT PHYSICS TOY */}
          <div
            ref={card1Ref}
            onPointerMove={handleCard1PointerMove}
            onPointerLeave={handleCard1PointerLeave}
            className="fm-card-dots relative h-[44.6rem] overflow-hidden bg-[#12319E] p-[3.2rem] text-white select-none"
          >
            {/* Thin white-28% concentric blueprint arcs */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 500 446"
              fill="none"
            >
              <circle cx="250" cy="180" r="135" stroke="rgba(255,255,255,0.18)" strokeDasharray="4 4" />
              <circle cx="250" cy="180" r="210" stroke="rgba(255,255,255,0.12)" />
            </svg>

            {/* Physics-coupled discs + connecting rod */}
            <div className="relative h-[26rem] w-full">
              {/* Rigid Rod */}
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

              {/* Disc A: 9.6rem white disc with briefcase */}
              <button
                type="button"
                aria-label="Grab and fling workspace disc"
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
                className="absolute flex h-[9.6rem] w-[9.6rem] -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full bg-white text-[#0B0B0F] shadow-[0_14px_34px_rgba(0,0,0,0.28)] active:cursor-grabbing"
              >
                <Briefcase className="h-[3.6rem] w-[3.6rem]" strokeWidth={1.75} aria-hidden="true" />
              </button>

              {/* Disc B: 7.4rem white disc with overlapping $ badges */}
              <button
                type="button"
                aria-label="Grab and fling checkpoint disc"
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
                className="absolute flex h-[7.4rem] w-[7.4rem] -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full bg-white text-[#0B0B0F] shadow-[0_14px_34px_rgba(0,0,0,0.28)] active:cursor-grabbing"
              >
                <div className="relative flex items-center">
                  <DollarSign className="h-[2.4rem] w-[2.4rem] -mr-[0.7rem]" strokeWidth={2} aria-hidden="true" />
                  <DollarSign className="h-[2.4rem] w-[2.4rem] opacity-75" strokeWidth={2} aria-hidden="true" />
                </div>
              </button>
            </div>

            {/* Centred Copy */}
            <div className="relative z-20 mx-auto max-w-[34rem] text-center">
              <h3 className="text-[2.5rem] font-medium tracking-[-0.02em] text-white">
                Business Operations
              </h3>
              <p className="mt-[0.8rem] text-[1.65rem] leading-[1.35] text-white/80">
                Automatically routing actions and keeping operational processes moving.
              </p>
            </div>

            {/* Parallax Grass Image fading smoothly into navy */}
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

          {/* CARD 2: FINANCE & WEBVIEW2 TRANSLUCENT STEP CARDS + AVATAR FOLLOWER */}
          <div
            ref={card2Ref}
            onPointerMove={handleCard2PointerMove}
            onPointerLeave={handleCard2PointerLeave}
            className="fm-card-dots relative h-[44.6rem] overflow-hidden bg-[#12319E] p-[3.2rem] text-white select-none"
          >
            {/* Square geometric corner decoration */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[2.4rem] right-[2.4rem] h-[12rem] w-[20rem] border border-white/15"
            />

            {/* Row of 3 translucent step cards cropped off left edge */}
            <div className="relative z-20 -ml-[3.5rem] mt-[1rem] flex items-center gap-0 overflow-visible">
              {/* Step 1 (cropped left edge) */}
              <div
                onMouseEnter={() => setHoveredStep(0)}
                onMouseLeave={() => setHoveredStep(null)}
                style={{
                  transform: hoveredStep === 0 ? 'translateY(-0.4rem)' : 'translateY(0)',
                }}
                className={`w-[22rem] shrink-0 border p-[1.3rem] backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 ${
                  hoveredStep === 0
                    ? 'border-white/55 bg-white/20'
                    : 'border-white/24 bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between text-[1.1rem] text-white/75">
                  <span>Trigger</span>
                  <MoreVertical className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
                </div>
                <div className="mt-[0.8rem] text-[1.35rem] font-medium text-white">
                  Inspect repo &amp; DOM
                </div>
              </div>

              {/* Pulse Connector 1 */}
              <div aria-hidden="true" className="relative h-[2px] w-[4.2rem] shrink-0 bg-white/28">
                <span
                  className={`absolute inset-y-0 left-0 w-full bg-white transition-opacity duration-300 ${
                    hoveredStep === 1 || (hoveredStep === null && idlePulseStep === 0)
                      ? 'opacity-95'
                      : 'opacity-0'
                  }`}
                />
              </div>

              {/* Step 2 */}
              <div
                onMouseEnter={() => setHoveredStep(1)}
                onMouseLeave={() => setHoveredStep(null)}
                style={{
                  transform: hoveredStep === 1 ? 'translateY(-0.4rem)' : 'translateY(0)',
                }}
                className={`w-[24rem] shrink-0 border p-[1.3rem] backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 ${
                  hoveredStep === 1
                    ? 'border-white/55 bg-white/20'
                    : 'border-white/24 bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between text-[1.1rem] text-white/75">
                  <span>Extract Data</span>
                  <MoreVertical className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
                </div>
                <div className="mt-[0.8rem] text-[1.35rem] font-medium text-white">
                  Capture selector &amp; diff
                </div>
              </div>

              {/* Pulse Connector 2 */}
              <div aria-hidden="true" className="relative h-[2px] w-[4.2rem] shrink-0 bg-white/28">
                <span
                  className={`absolute inset-y-0 left-0 w-full bg-white transition-opacity duration-300 ${
                    hoveredStep === 2 || (hoveredStep === null && idlePulseStep === 1)
                      ? 'opacity-95'
                      : 'opacity-0'
                  }`}
                />
              </div>

              {/* Step 3 */}
              <div
                onMouseEnter={() => setHoveredStep(2)}
                onMouseLeave={() => setHoveredStep(null)}
                style={{
                  transform: hoveredStep === 2 ? 'translateY(-0.4rem)' : 'translateY(0)',
                }}
                className={`w-[25rem] shrink-0 border p-[1.3rem] backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 ${
                  hoveredStep === 2
                    ? 'border-white/55 bg-white/20'
                    : 'border-white/24 bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between text-[1.1rem] text-white/75">
                  <span>Validate</span>
                  <MoreVertical className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
                </div>
                <div className="mt-[0.8rem] text-[1.35rem] font-medium text-white">
                  Verify patch &amp; bounds
                </div>
                <div className="mt-[1rem] flex flex-wrap gap-[0.5rem]">
                  {['name', 'path', 'sha', 'status'].map((tag) => (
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

            {/* Lagging Pointer Arrow + Black Pill Badge with Avatar */}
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
              <div className="inline-flex items-center gap-[0.65rem] rounded-full bg-[#0B0B0F] py-[0.35rem] pl-[0.35rem] pr-[1.1rem] text-[1.15rem] font-medium text-white shadow-lg">
                <span
                  style={{ backgroundPosition: '50% 100%' }}
                  className="fm-avatar-sprite h-[2.1rem] w-[2.1rem] rounded-full border border-white/25"
                />
                <span>{badgeText}</span>
              </div>
            </div>

            {/* Centred Copy */}
            <div className="relative z-20 mx-auto mt-[8.6rem] max-w-[52rem] text-center">
              <h3 className="text-[2.5rem] font-medium tracking-[-0.02em] text-white">
                WebView2 &amp; Approval Routing
              </h3>
              <p className="mt-[0.8rem] text-[1.65rem] leading-[1.35] text-white/80">
                Capture live DOM selectors, validate patch hashes, and streamline human approvals across steps.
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

          {/* CARD 3 (FULL WIDTH ROW 2): SALES & CRM / TELEMETRY SPLINE CURVE */}
          <div
            ref={card3Ref}
            onPointerMove={handleCard3PointerMove}
            onPointerLeave={handleCard3PointerLeave}
            className="fm-card-dots relative flex h-[44.6rem] flex-col justify-between overflow-hidden bg-[#12319E] p-[4rem] text-white select-none min-[901px]:col-span-2 min-[901px]:flex-row min-[901px]:items-end max-[900px]:h-auto max-[900px]:min-h-[46rem]"
          >
            {/* Thin architectural white-28% arcs */}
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
              <h3 className="text-[2.6rem] font-medium tracking-[-0.02em] text-white">
                Verification &amp; Guard Coverage
              </h3>
              <p className="mt-[0.9rem] text-[1.7rem] leading-[1.35] text-white/82">
                Inspect every workspace mutation, path check, and Shadow-Git snapshot the moment it runs.
              </p>
            </div>

            {/* Right 60% Interactive Spline Trend Chart */}
            <div className="relative z-20 mt-[2rem] w-full min-[901px]:mt-0 min-[901px]:w-[60%] min-[901px]:self-start">
              <div className="flex flex-wrap items-baseline justify-between gap-[1.5rem]">
                <div>
                  <div className="text-[1.3rem] font-medium text-white/75">Verification Check Trend</div>
                  <div className="mt-[0.4rem] flex items-baseline gap-[1rem]">
                    <span className="font-mono text-[3.4rem] font-medium text-[#4ADE80]">
                      +{convPct}%
                    </span>
                    <span className="text-[1.45rem] text-white/85">Verified Confidence</span>
                  </div>
                </div>
              </div>

              <div className="relative mt-[1.6rem] h-[22rem] w-full">
                <svg viewBox="0 0 600 220" preserveAspectRatio="none" className="h-full w-full overflow-visible">
                  <defs>
                    <linearGradient id="fm-curve-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                      <stop offset="100%" stopColor="rgba(255,255,255,0.0)" />
                    </linearGradient>
                  </defs>

                  <path d={CURVE_AREA_PATH} fill="url(#fm-curve-fill)" />
                  <path d={CURVE_LINE_PATH} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5" />

                  {/* Dashed vertical drop-line */}
                  <line
                    x1={dotX}
                    y1={dotY}
                    x2={dotX}
                    y2="220"
                    stroke="rgba(255,255,255,0.55)"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />

                  {/* Halo + Cream Dot */}
                  <circle cx={dotX} cy={dotY} r="13" fill="rgba(255,248,220,0.22)" />
                  <circle cx={dotX} cy={dotY} r="5.5" fill="#FFFDF5" />
                </svg>

                {/* White pill beside cursor dot */}
                <div
                  style={{
                    left: `${Math.min(82, Math.max(8, curveT * 100))}%`,
                    top: `${(dotY / 220) * 100}%`,
                  }}
                  className="pointer-events-none absolute -translate-y-1/2 translate-x-[1.6rem] rounded-full bg-white px-[1.2rem] py-[0.45rem] font-mono text-[1.2rem] font-medium text-[#0B0B0F] shadow-lg"
                >
                  {leadCount} checks
                </div>
              </div>
            </div>

            {/* Close-up Pink-Tipped Grass parallax background */}
            <div
              aria-hidden="true"
              style={{ transform: `translate3d(${card3Parallax.x}rem, ${card3Parallax.y}rem, 0)` }}
              className="pointer-events-none absolute inset-x-[-2rem] bottom-[-1rem] z-10 h-[18rem]"
            >
              <img
                src={CARD_GRASS_CLOSEUP_URL}
                alt=""
                className="h-full w-full object-cover object-top"
                style={{
                  maskImage: 'linear-gradient(to bottom, transparent 0%, black 52%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 52%)',
                }}
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[5.5rem] bg-gradient-to-t from-[#12319E] to-transparent"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
