import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Check, FileText, Globe, Layers, MoreVertical, RotateCcw, ShieldCheck } from 'lucide-react';

type AuditFilter = 'all' | 'safety' | 'tasks';

const AUDIT_LOGS: Record<
  AuditFilter,
  {
    label: string;
    summary: string;
    entries: Array<{ id: string; title: string; detail: string; status: string; badge: string }>;
  }
> = {
  all: {
    label: 'All Activity',
    summary: 'Backup created · 4 files checked · Ready to undo',
    entries: [
      {
        id: 'a1',
        title: 'Backup created',
        detail: 'Saved automatic restore point before edits',
        status: 'Protected',
        badge: '#4ADE80',
      },
      {
        id: 'a2',
        title: '4 files checked',
        detail: 'Stayed strictly inside your selected folder',
        status: 'Verified',
        badge: '#60A5FA',
      },
      {
        id: 'a3',
        title: 'Side browser check',
        detail: 'Preview page checked without moving your mouse',
        status: 'Done',
        badge: '#4ADE80',
      },
      {
        id: 'a4',
        title: 'Ready to undo',
        detail: 'One-click rewind available anytime',
        status: 'Ready',
        badge: '#FBBF24',
      },
    ],
  },
  safety: {
    label: 'Backup & Safety',
    summary: 'Zero tracking · Keys locked in Windows · Undo ready',
    entries: [
      {
        id: 's1',
        title: 'Restore point #12',
        detail: 'Snapshot saved before updating homepage copy',
        status: 'Saved',
        badge: '#4ADE80',
      },
      {
        id: 's2',
        title: 'Folder privacy lock',
        detail: 'Blocked access outside chosen workspace folder',
        status: 'Active',
        badge: '#60A5FA',
      },
      {
        id: 's3',
        title: 'API key vault',
        detail: 'Credentials stored safely in Windows Credential Manager',
        status: 'Encrypted',
        badge: '#4ADE80',
      },
      {
        id: 's4',
        title: 'Telemetry status',
        detail: 'Zero background tracking or analytics sent',
        status: 'Private',
        badge: '#60A5FA',
      },
    ],
  },
  tasks: {
    label: 'Steps Done',
    summary: '3 of 3 requested steps verified locally',
    entries: [
      {
        id: 't1',
        title: 'Updated headline copy',
        detail: 'Applied edit with before-and-after preview',
        status: 'Saved',
        badge: '#4ADE80',
      },
      {
        id: 't2',
        title: 'Checked layout spacing',
        detail: 'Verified desktop and mobile views in side browser',
        status: 'Passed',
        badge: '#4ADE80',
      },
      {
        id: 't3',
        title: 'Verified safety checksum',
        detail: 'Confirmed clean build with zero errors',
        status: 'Done',
        badge: '#60A5FA',
      },
      {
        id: 't4',
        title: 'Session idle',
        detail: 'Waiting for your next instruction',
        status: 'Ready',
        badge: '#FBBF24',
      },
    ],
  },
};

export function UseCasesSection() {
  // === CARD 1: SAFE FILE EDITS & ONE-CLICK UNDO PHYSICS TOY ===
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
  };

  // === CARD 2: BUILT-IN SIDE BROWSER & APPROVAL FLOW ===
  const card2Ref = useRef<HTMLDivElement>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [idlePulseStep, setIdlePulseStep] = useState(0);
  const [followerPos, setFollowerPos] = useState({ x: 46, y: 40 });
  const followerTargetRef = useRef({ x: 46, y: 40, inside: false });

  useEffect(() => {
    const id = window.setInterval(() => {
      setIdlePulseStep((s) => (s + 1) % 3);
    }, 1400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let cx = 46;
    let cy = 40;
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
    followerTargetRef.current = {
      x: Math.max(12, Math.min(82, nx * 100)),
      y: Math.max(18, Math.min(44, ny * 100)),
      inside: true,
    };
  };

  const handleCard2PointerLeave = () => {
    setHoveredStep(null);
    followerTargetRef.current = { x: 46, y: 40, inside: false };
  };

  const badgeText =
    hoveredStep === 0 ? 'reading page' : hoveredStep === 2 ? 'safe & approved' : 'ready to save';

  // === CARD 3: LOCAL AUDIT LOG PREVIEW ===
  const [auditFilter, setAuditFilter] = useState<AuditFilter>('all');
  const activeAudit = AUDIT_LOGS[auditFilter];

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
        <div className="inline-flex h-[3.6rem] items-center gap-[1rem] rounded-full bg-[#F2F3F5] pl-[0.4rem] pr-[1.6rem]">
          <span className="flex h-[2.8rem] w-[2.8rem] items-center justify-center rounded-full bg-[#165DFF] text-white">
            <Layers className="h-[1.4rem] w-[1.4rem]" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="text-[1.15rem] font-semibold tracking-[0.06em] text-[#111827]">
            WHAT KRYTH DOES
          </span>
        </div>

        <div className="mt-[2.8rem] flex flex-col justify-between gap-[3rem] min-[901px]:flex-row min-[901px]:items-end">
          <h2 className="font-editorial text-[5.4rem] leading-[0.98] text-[#111827] max-[560px]:text-[4.2rem]">
            Built for real work
            <br />
            on your computer
          </h2>
          <p className="max-w-[46.8rem] text-[2.15rem] leading-[1.35] text-[#454D5F]">
            KRYTH helps you edit files safely, open websites in its side browser, and undo any change in one click.
          </p>
        </div>

        <div className="mt-[5.2rem] grid grid-cols-1 gap-[2.1rem] min-[901px]:grid-cols-[49.8fr_84.2fr]">
          {/* CARD 1: SAFE FILE EDITS & ONE-CLICK UNDO */}
          <div
            ref={card1Ref}
            onPointerMove={handleCard1PointerMove}
            onPointerLeave={handleCard1PointerLeave}
            style={{
              background: 'linear-gradient(180deg, #0D2E8C 0%, #103299 75%, #12319E 100%)',
            }}
            className="fm-card-dots relative flex h-[44.6rem] flex-col justify-between overflow-hidden p-[3.2rem] text-white select-none"
          >
            <div className="relative z-20 inline-flex w-fit items-center gap-[0.6rem] rounded-full border border-white/22 bg-white/10 px-[1.1rem] py-[0.35rem] text-[1.08rem] font-medium text-white/95">
              <span className="h-[0.55rem] w-[0.55rem] rounded-full bg-[#4ADE80]" aria-hidden="true" />
              <span>Automatic backup before edits</span>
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

              <button
                type="button"
                aria-label="Drag file icon"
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
                <FileText className="h-[3.6rem] w-[3.6rem]" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Drag undo backup icon"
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
                  <RotateCcw className="h-[2.2rem] w-[2.2rem] text-[#165DFF]" strokeWidth={2} aria-hidden="true" />
                  <ShieldCheck className="h-[2.1rem] w-[2.1rem] text-[#16A34A]" strokeWidth={2} aria-hidden="true" />
                </div>
              </button>
            </div>

            <div className="relative z-20 mx-auto max-w-[35rem] text-center">
              <h3 className="text-[2.5rem] font-medium tracking-[-0.02em] text-white">
                Safe Edits &amp; Instant Undo
              </h3>
              <p className="mt-[0.8rem] text-[1.65rem] leading-[1.35] text-white/85">
                Update files with automatic backups saved before every edit—rewind anytime in one click.
              </p>
            </div>
          </div>

          {/* CARD 2: BUILT-IN SIDE BROWSER & APPROVAL FLOW */}
          <div
            ref={card2Ref}
            onPointerMove={handleCard2PointerMove}
            onPointerLeave={handleCard2PointerLeave}
            style={{
              background: 'linear-gradient(180deg, #165DFF 0%, #1143BA 62%, #12319E 100%)',
            }}
            className="fm-card-dots relative flex min-h-[44.6rem] flex-col justify-between overflow-hidden p-[3.2rem] text-white select-none"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[2.4rem] right-[2.4rem] h-[12rem] w-[20rem] border border-white/18 max-[760px]:hidden"
            />

            {/* 3-Step Flow: horizontal on wide viewports, stacked vertically on narrow/mobile */}
            <div className="relative z-20 mt-[1rem] flex flex-col items-stretch gap-0 min-[761px]:-ml-[3.5rem] min-[761px]:flex-row min-[761px]:items-center">
              <div
                onMouseEnter={() => setHoveredStep(0)}
                onMouseLeave={() => setHoveredStep(null)}
                style={{
                  transform: hoveredStep === 0 ? 'translateY(-0.4rem)' : 'translateY(0)',
                }}
                className={`w-full shrink-0 border p-[1.3rem] backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 min-[761px]:w-[22rem] ${
                  hoveredStep === 0
                    ? 'border-white/75 bg-white text-[#111827]'
                    : 'border-white/28 bg-[#0C256D]/55 text-white'
                }`}
              >
                <div className="flex items-center justify-between text-[1.08rem]">
                  <span
                    className={`rounded-full px-[0.7rem] py-[0.15rem] text-[0.98rem] font-semibold ${
                      hoveredStep === 0 ? 'bg-[#EEF4FF] text-[#165DFF]' : 'bg-white/15 text-[#BFDBFE]'
                    }`}
                  >
                    1. Open
                  </span>
                  <MoreVertical className="h-[1.2rem] w-[1.2rem] opacity-70" aria-hidden="true" />
                </div>
                <div className="mt-[0.8rem] text-[1.35rem] font-medium">
                  Reads page in side tab
                </div>
              </div>

              {/* Connector 1: vertical on mobile, horizontal on desktop */}
              <div
                aria-hidden="true"
                className="relative mx-auto h-[2.2rem] w-[2px] shrink-0 bg-white/30 min-[761px]:mx-0 min-[761px]:h-[2px] min-[761px]:w-[4.2rem]"
              >
                <span
                  className={`absolute inset-0 bg-white transition-opacity duration-300 ${
                    hoveredStep === 1 || (hoveredStep === null && idlePulseStep === 0)
                      ? 'opacity-95'
                      : 'opacity-0'
                  }`}
                />
              </div>

              <div
                onMouseEnter={() => setHoveredStep(1)}
                onMouseLeave={() => setHoveredStep(null)}
                style={{
                  transform: hoveredStep === 1 ? 'translateY(-0.4rem)' : 'translateY(0)',
                }}
                className={`w-full shrink-0 border p-[1.3rem] backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 min-[761px]:w-[24rem] ${
                  hoveredStep === 1
                    ? 'border-white/75 bg-white text-[#111827]'
                    : 'border-white/28 bg-[#0C256D]/55 text-white'
                }`}
              >
                <div className="flex items-center justify-between text-[1.08rem]">
                  <span
                    className={`rounded-full px-[0.7rem] py-[0.15rem] text-[0.98rem] font-semibold ${
                      hoveredStep === 1 ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-[#16A34A]/30 text-[#BBF7D0]'
                    }`}
                  >
                    2. Check
                  </span>
                  <MoreVertical className="h-[1.2rem] w-[1.2rem] opacity-70" aria-hidden="true" />
                </div>
                <div className="mt-[0.8rem] text-[1.35rem] font-medium">
                  Finds what you asked for
                </div>
              </div>

              {/* Connector 2: vertical on mobile, horizontal on desktop */}
              <div
                aria-hidden="true"
                className="relative mx-auto h-[2.2rem] w-[2px] shrink-0 bg-white/30 min-[761px]:mx-0 min-[761px]:h-[2px] min-[761px]:w-[4.2rem]"
              >
                <span
                  className={`absolute inset-0 bg-white transition-opacity duration-300 ${
                    hoveredStep === 2 || (hoveredStep === null && idlePulseStep === 1)
                      ? 'opacity-95'
                      : 'opacity-0'
                  }`}
                />
              </div>

              <div
                onMouseEnter={() => setHoveredStep(2)}
                onMouseLeave={() => setHoveredStep(null)}
                style={{
                  transform: hoveredStep === 2 ? 'translateY(-0.4rem)' : 'translateY(0)',
                }}
                className={`w-full shrink-0 border p-[1.3rem] backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 min-[761px]:w-[25rem] ${
                  hoveredStep === 2
                    ? 'border-white/75 bg-white text-[#111827]'
                    : 'border-white/28 bg-[#0C256D]/55 text-white'
                }`}
              >
                <div className="flex items-center justify-between text-[1.08rem]">
                  <span
                    className={`rounded-full px-[0.7rem] py-[0.15rem] text-[0.98rem] font-semibold ${
                      hoveredStep === 2 ? 'bg-[#FFFBEB] text-[#B45309]' : 'bg-[#D97706]/35 text-[#FDE68A]'
                    }`}
                  >
                    3. Approve
                  </span>
                  <MoreVertical className="h-[1.2rem] w-[1.2rem] opacity-70" aria-hidden="true" />
                </div>
                <div className="mt-[0.8rem] text-[1.35rem] font-medium">
                  Asks before acting
                </div>
                <div className="mt-[1rem] flex flex-wrap gap-[0.5rem]">
                  {['preview', 'confirm', 'backup', 'save'].map((tag) => (
                    <span
                      key={tag}
                      className="bg-[#0B0B0F] px-[0.7rem] py-[0.25rem] text-[1rem] font-medium text-white"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div
              aria-hidden="true"
              style={{
                left: `${followerPos.x}%`,
                top: `${followerPos.y}%`,
              }}
              className="pointer-events-none absolute z-30 hidden -translate-x-1 -translate-y-1 items-start gap-[0.5rem] min-[761px]:flex"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M4 3L19 11L12.5 13L10 19.5L4 3Z" fill="#0B0B0F" stroke="#FFFFFF" strokeWidth="1.5" />
              </svg>
              <div className="inline-flex items-center gap-[0.65rem] rounded-full bg-[#0B0B0F] py-[0.35rem] pl-[0.35rem] pr-[1.15rem] text-[1.15rem] font-medium text-white shadow-lg">
                <span className="flex h-[2.1rem] w-[2.1rem] items-center justify-center rounded-full bg-white p-[0.25rem]">
                  <img src="/brand/kryth-logo.png" alt="" className="h-full w-full object-contain" />
                </span>
                <span className="text-[1.08rem]">{badgeText}</span>
              </div>
            </div>

            <div className="relative z-20 mx-auto mt-[3.2rem] max-w-[52rem] text-center min-[761px]:mt-[6rem]">
              <h3 className="text-[2.5rem] font-medium tracking-[-0.02em] text-white">
                Built-in Side Browser
              </h3>
              <p className="mt-[0.8rem] text-[1.65rem] leading-[1.35] text-white/88">
                KRYTH browses websites inside its own side window without stealing your mouse or personal browser tabs.
              </p>
            </div>
          </div>

          {/* CARD 3 (FULL WIDTH ROW 2): LOCAL AUDIT LOG PREVIEW */}
          <div
            style={{
              background: 'linear-gradient(135deg, #091B52 0%, #0D297A 58%, #102D8A 100%)',
            }}
            className="fm-card-dots relative flex flex-col justify-between gap-[3rem] overflow-hidden p-[4rem] text-white select-none min-[901px]:col-span-2 min-[901px]:flex-row min-[901px]:items-center max-[900px]:p-[3rem]"
          >
            {/* Left Copy & Compact Live Status Badge */}
            <div className="relative z-20 flex max-w-[40rem] flex-col justify-between gap-[2rem]">
              <div className="inline-flex w-fit items-center gap-[0.6rem] rounded-full border border-white/22 bg-white/10 px-[1.2rem] py-[0.45rem] text-[1.12rem] font-medium text-white">
                <span className="h-[0.65rem] w-[0.65rem] rounded-full bg-[#4ADE80]" aria-hidden="true" />
                <span>Local Session · Active</span>
              </div>

              <div>
                <h3 className="text-[2.7rem] font-medium tracking-[-0.02em] text-white">
                  Complete Clarity &amp; Control
                </h3>
                <p className="mt-[0.9rem] text-[1.7rem] leading-[1.38] text-white/85">
                  See every file changed, every website visited, and every safety check pass right in front of you.
                </p>
              </div>
            </div>

            {/* Right Scannable Local Audit Log Preview */}
            <div className="relative z-20 w-full border border-white/18 bg-[#081640]/90 p-[2.2rem] min-[901px]:w-[60%]">
              <div className="flex flex-wrap items-center justify-between gap-[1.2rem] border-b border-white/14 pb-[1.4rem]">
                <div>
                  <div className="text-[1.15rem] font-medium text-white/70">Local Activity Log</div>
                  <div className="mt-[0.25rem] text-[1.42rem] font-medium text-white">
                    {activeAudit.summary}
                  </div>
                </div>

                <div
                  role="group"
                  aria-label="Filter local activity log"
                  className="inline-flex flex-wrap items-center gap-[0.35rem] rounded-full border border-white/20 bg-white/8 p-[0.28rem]"
                >
                  {(['all', 'safety', 'tasks'] as AuditFilter[]).map((mode) => {
                    const selected = auditFilter === mode;
                    const cfg = AUDIT_LOGS[mode];
                    return (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setAuditFilter(mode)}
                        style={{
                          backgroundColor: selected ? '#FFFFFF' : 'transparent',
                          color: selected ? '#111827' : 'rgba(255,255,255,0.84)',
                        }}
                        className="rounded-full px-[1rem] py-[0.35rem] text-[1.08rem] font-medium transition-colors"
                      >
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-[1.2rem] divide-y divide-white/10">
                {activeAudit.entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-[1.4rem] py-[1rem]"
                  >
                    <div className="flex min-w-0 items-center gap-[1rem]">
                      <span className="flex h-[2.4rem] w-[2.4rem] shrink-0 items-center justify-center rounded-full bg-white/10 text-[#4ADE80]">
                        {entry.id.startsWith('a3') ? (
                          <Globe className="h-[1.25rem] w-[1.25rem]" aria-hidden="true" />
                        ) : (
                          <Check className="h-[1.25rem] w-[1.25rem]" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[1.32rem] font-medium text-white">{entry.title}</div>
                        <div className="truncate text-[1.15rem] text-white/70">{entry.detail}</div>
                      </div>
                    </div>
                    <span
                      style={{ color: entry.badge }}
                      className="shrink-0 rounded-full border border-white/15 bg-white/8 px-[0.95rem] py-[0.22rem] text-[1.05rem] font-medium"
                    >
                      {entry.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
