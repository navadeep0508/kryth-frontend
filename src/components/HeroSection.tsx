import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react';
import {
  ArrowRight,
  ArrowUp,
  AtSign,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  FileText,
  FolderOpen,
  Globe,
  Layers,
  Minus,
  PanelRightClose,
  PanelRightOpen,
  Paperclip,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Square,
  Terminal,
  Workflow,
  X,
} from 'lucide-react';
import { GrassHillsCanvas } from './GrassHillsCanvas';
import { RELEASE } from '../data/releaseData';

type PanelSurface = 'light';
type CenterView = 'execution' | 'home' | 'settings';
type RightTab = 'browser' | 'diff' | 'conpty';
type ControlMode = 'Ask Before Edits' | 'Edit with Backups' | 'Browser Mode' | 'Auto Mode';

interface ActionStepItem {
  id: string;
  label: string;
  detail: string;
  duration: string;
  targetTab: RightTab;
  tag: string;
}

const DEFAULT_STEPS: ActionStepItem[] = [
  {
    id: 's1',
    label: 'Opened page',
    detail: 'Side browser preview loaded',
    duration: 'Ready',
    targetTab: 'browser',
    tag: 'Browser',
  },
  {
    id: 's2',
    label: 'Read folder',
    detail: '4 project files reviewed',
    duration: 'Done',
    targetTab: 'diff',
    tag: 'Backup',
  },
  {
    id: 's3',
    label: 'Saved edit',
    detail: 'Updated homepage headline & spacing',
    duration: 'Done',
    targetTab: 'diff',
    tag: 'Changes',
  },
  {
    id: 's4',
    label: 'Verified',
    detail: 'All links & layout checks passed',
    duration: 'Passed',
    targetTab: 'conpty',
    tag: 'Summary',
  },
];

const HOME_STARTERS = [
  {
    title: 'Explain a folder',
    desc: 'Scan files on your PC and summarize how everything works in simple words.',
    prompt: 'Look through my project folder and explain how the main files work.',
    tab: 'diff' as RightTab,
  },
  {
    title: 'Fix mistakes safely',
    desc: 'Find issues in your files, apply clean fixes, and show before-and-after changes.',
    prompt: 'Check for broken layout spacing, fix it, and save a backup point.',
    tab: 'diff' as RightTab,
  },
  {
    title: 'Browse a website',
    desc: 'Open any page in the built-in browser window without taking over your mouse.',
    prompt: 'Open the preview page in the side browser and check that text is clear.',
    tab: 'browser' as RightTab,
  },
  {
    title: 'Check & review work',
    desc: 'Verify recent changes and keep a one-click restore point ready anytime.',
    prompt: 'Verify recent updates and confirm our backup restore point is ready.',
    tab: 'conpty' as RightTab,
  },
] as const;

const SURFACE_THEMES: Record<
  PanelSurface,
  {
    label: string;
    swatch: string;
    shellBg: string;
    shellBorder: string;
    titlebarBg: string;
    sidebarBg: string;
    sidebarBorder: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    subtleBg: string;
    selectedBg: string;
    selectedText: string;
    cardBg: string;
    cardBorder: string;
    composerBg: string;
    composerBorder: string;
  }
> = {
  light: {
    label: 'Light',
    swatch: '#FFFFFF',
    shellBg: '#FFFFFF',
    shellBorder: 'rgba(17, 24, 39, 0.14)',
    titlebarBg: '#FFFFFF',
    sidebarBg: '#F9FAFB',
    sidebarBorder: '#E5E6EB',
    textPrimary: '#1D1D1F',
    textSecondary: '#454D5F',
    textMuted: '#6B7280',
    subtleBg: '#F2F3F5',
    selectedBg: '#EEF4FF',
    selectedText: '#165DFF',
    cardBg: '#FFFFFF',
    cardBorder: '#E5E6EB',
    composerBg: '#FFFFFF',
    composerBorder: '#D0D4DC',
  },
};

const USER_BENEFITS_MARQUEE = [
  {
    name: 'Built-in Browser',
    glyph: 'M10 2a8 8 0 1 0 0 16a8 8 0 0 0 0-16zm0 2.5a5.5 5.5 0 0 1 4.9 3H5.1A5.5 5.5 0 0 1 10 4.5zM4.6 9.5h10.8a5.6 5.6 0 0 1 0 2H4.6a5.6 5.6 0 0 1 0-2zm.5 4h9.8A5.5 5.5 0 0 1 10 15.5a5.5 5.5 0 0 1-4.9-2z',
  },
  {
    name: 'One-Click Undo',
    glyph: 'M6 3a2.5 2.5 0 1 0 .8 4.9v4.2a2.5 2.5 0 1 0 1.6 0V9.4c.5.4 1.3.6 2.1.6h1a2.5 2.5 0 1 0 0-1.6h-1c-1.1 0-1.9-.6-2.1-1.3V7.9A2.5 2.5 0 0 0 6 3z',
  },
  {
    name: 'Safe File Edits',
    glyph: 'M4 3h8l4 4v10H4V3zm2 2v10h8V8h-3V5H6zm2 4h4v1.5H8V9zm0 3h4v1.5H8V12z',
  },
  {
    name: 'Folder Privacy',
    glyph: 'M10 2l6 2.5v4.8c0 3.9-2.5 7.4-6 8.7c-3.5-1.3-6-4.8-6-8.7V4.5L10 2zm0 4.2l-3.2 1.3v2.4c0 2.1 1.3 4 3.2 4.8c1.9-.8 3.2-2.7 3.2-4.8V7.5L10 6.2z',
  },
  {
    name: 'Run Tasks Fast',
    glyph: 'M3 4h14v12H3V4zm2 2v8h10V6H5zm1.5 2L9 10l-2.5 2l1 1l3.5-3L7.5 7l-1 1zm4 3.5H13V13h-2.5v-1.5z',
  },
  {
    name: 'Your AI Choice',
    glyph: 'M4 6a2 2 0 0 1 2-2h3v2H6v8h3v2H6a2 2 0 0 1-2-2V6zm7-2h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3v-2h3V6h-3V4zm-3 5h4v2H8V9z',
  },
] as const;

interface HeroSectionProps {
  onOpenDocs: () => void;
}

export function HeroSection({ onOpenDocs }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const dashRef = useRef<HTMLDivElement>(null);

  const [cursorNorm, setCursorNorm] = useState({ x: 0.5, y: 0.5 });
  const targetTiltRef = useRef({ rx: 0, ry: 0, lift: 0 });
  const currentTiltRef = useRef({ rx: 0, ry: 0, lift: 0 });

  const [activeNav, setActiveNav] = useState<'Search' | 'Tasks' | 'Addons' | 'Backups' | 'Settings'>('Tasks');
  const [activeFolder, setActiveFolder] = useState<'website-project' | 'daily-notes'>('website-project');
  const [centerView, setCenterView] = useState<CenterView>('execution');
  const [rightOpen, setRightOpen] = useState(true);
  const [rightTab, setRightTab] = useState<RightTab>('browser');
  const [showThinking, setShowThinking] = useState(false);
  const [controlMode, setControlMode] = useState<ControlMode>('Edit with Backups');
  const [promptText, setPromptText] = useState('');
  const [activePromptBubble, setActivePromptBubble] = useState(
    'Update my website headline cleanly and check it in the side browser'
  );
  const [steps, setSteps] = useState<ActionStepItem[]>(DEFAULT_STEPS);
  const [runState, setRunState] = useState<'completed' | 'running'>('completed');

  const theme = SURFACE_THEMES.light;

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

  const triggerTaskRun = (submittedPrompt: string, focusTab: RightTab = 'browser') => {
    const cleaned = submittedPrompt.trim();
    if (!cleaned) return;
    setActivePromptBubble(cleaned);
    setCenterView('execution');
    setActiveNav('Tasks');
    setRightOpen(true);
    setRightTab(focusTab);
    setRunState('running');
    setPromptText('');

    window.setTimeout(() => {
      setSteps([
        {
          id: `run-${Date.now()}-1`,
          label: focusTab === 'browser' ? 'Opened page' : focusTab === 'conpty' ? 'Checked' : 'Read folder',
          detail:
            focusTab === 'browser'
              ? 'Page preview verified in side tab'
              : focusTab === 'conpty'
                ? 'All tasks completed cleanly'
                : 'Scanned folder & saved backup point',
          duration: 'Done',
          targetTab: focusTab,
          tag: focusTab === 'browser' ? 'Browser' : focusTab === 'conpty' ? 'Summary' : 'Changes',
        },
        ...DEFAULT_STEPS.slice(1, 3),
      ]);
      setRunState('completed');
    }, 520);
  };

  const handleComposerSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!promptText.trim()) return;
    const lowered = promptText.toLowerCase();
    const target: RightTab =
      lowered.includes('browser') || lowered.includes('page') || lowered.includes('web')
        ? 'browser'
        : lowered.includes('check') || lowered.includes('verify')
          ? 'conpty'
          : 'diff';
    triggerTaskRun(promptText, target);
  };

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
      {/* Lightweight Open-Sky & Nature Atmosphere: daylight glow, sunbeams, clouds, corner birds, horizon haze & breeze petals */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 88% 10%, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0.08) 30%, transparent 56%)',
        }}
        className="pointer-events-none absolute inset-0 z-0"
      />
      {/* Soft diagonal sunbeams from upper-right sky */}
      <div
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(125deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.04) 45%, transparent 75%)',
          transform: 'rotate(-16deg)',
        }}
        className="pointer-events-none absolute -top-[10rem] right-[-6rem] z-0 h-[54rem] w-[26rem] blur-2xl"
      />
      <div
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(125deg, rgba(255, 255, 255, 0.1) 0%, transparent 70%)',
          transform: 'rotate(-20deg)',
        }}
        className="pointer-events-none absolute -top-[6rem] right-[14rem] z-0 h-[48rem] w-[16rem] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="fm-cloud-a pointer-events-none absolute top-[9rem] left-[-6rem] z-0 h-[14rem] w-[42rem] rounded-full bg-white/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="fm-cloud-b pointer-events-none absolute top-[18rem] right-[-4rem] z-0 h-[16rem] w-[48rem] rounded-full bg-white/16 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="fm-cloud-a pointer-events-none absolute top-[34rem] left-[18%] z-0 h-[12rem] w-[36rem] rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="fm-cloud-b pointer-events-none absolute top-[6rem] left-[30%] z-0 h-[9rem] w-[30rem] rounded-full bg-white/10 blur-3xl max-[560px]:hidden"
      />
      <div
        aria-hidden="true"
        className="fm-cloud-a pointer-events-none absolute top-[26rem] right-[12%] z-0 h-[11rem] w-[34rem] rounded-full bg-white/12 blur-3xl max-[560px]:hidden"
      />

      {/* Distant layered misted mountain/meadow ridges on the horizon */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-[16rem] z-0 h-[22rem] w-full opacity-22"
      >
        <path
          d="M0,190 C190,115 360,150 560,120 C760,90 930,145 1130,105 C1270,78 1370,115 1440,130 L1440,260 L0,260 Z"
          fill="rgba(255, 255, 255, 0.28)"
        />
        <path
          d="M0,215 C220,165 440,195 690,155 C940,115 1180,175 1440,150 L1440,260 L0,260 Z"
          fill="rgba(220, 238, 255, 0.35)"
        />
      </svg>

      {/* Subtle distant soaring birds in upper sky corners */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 40"
        fill="none"
        className="pointer-events-none absolute top-[11rem] left-[6rem] z-0 w-[9rem] opacity-25 max-[560px]:hidden"
      >
        <path d="M6 18 Q13 10 20 18 Q27 10 34 18" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M56 10 Q61 4 66 10 Q71 4 76 10" stroke="white" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 110 40"
        fill="none"
        className="pointer-events-none absolute top-[15rem] right-[7rem] z-0 w-[8.5rem] opacity-22 max-[560px]:hidden"
      >
        <path d="M12 18 Q18 11 24 18 Q30 11 36 18" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M58 26 Q63 20 68 26 Q73 20 78 26" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M82 14 Q86 9 90 14 Q94 9 98 14" stroke="white" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
      <div
        aria-hidden="true"
        style={{
          background: 'linear-gradient(to top, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.06) 45%, transparent 100%)',
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[28rem]"
      />

      {/* Breeze-carried pink blossom petals, green leaves, dandelion wisps, sun motes & butterflies */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-25 overflow-hidden">
        {/* Pink petals & sunlit leaves */}
        <span
          style={{ animationDelay: '0s' }}
          className="fm-petal-a absolute bottom-[22rem] left-[8%] h-[0.7rem] w-[1.15rem] rounded-full bg-[#FBCFE8]/85 blur-[0.3px]"
        />
        <span
          style={{ animationDelay: '-5s' }}
          className="fm-petal-b absolute bottom-[18rem] left-[28%] h-[0.55rem] w-[0.55rem] rounded-full bg-[#FEF9C3]/80 blur-[0.4px]"
        />
        <span
          style={{ animationDelay: '-9s' }}
          className="fm-petal-a absolute bottom-[24rem] left-[48%] h-[0.65rem] w-[1.05rem] rounded-full bg-[#FBCFE8]/78 blur-[0.3px]"
        />
        <span
          style={{ animationDelay: '-3s' }}
          className="fm-petal-b absolute bottom-[16rem] left-[66%] h-[0.5rem] w-[0.5rem] rounded-full bg-white/85 blur-[0.3px]"
        />
        <span
          style={{ animationDelay: '-12s' }}
          className="fm-petal-a absolute bottom-[20rem] left-[78%] h-[0.6rem] w-[1rem] rounded-full bg-[#F9A8D4]/80 blur-[0.3px]"
        />
        <span
          style={{ animationDelay: '-7s' }}
          className="fm-petal-b absolute bottom-[27rem] left-[16%] h-[0.55rem] w-[1.1rem] rounded-[50%_0_50%_0] bg-[#BBF7D0]/75 blur-[0.2px]"
        />
        <span
          style={{ animationDelay: '-14s' }}
          className="fm-petal-a absolute bottom-[25rem] left-[84%] h-[0.55rem] w-[1.05rem] rounded-[50%_0_50%_0] bg-[#BBF7D0]/70 blur-[0.2px]"
        />

        {/* Dandelion seed wisps rising on the breeze */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          style={{ animationDelay: '-2s' }}
          className="fm-seed absolute bottom-[20rem] left-[12%] h-[1.8rem] w-[1.8rem] opacity-75 max-[560px]:hidden"
        >
          <path d="M12 10 V22 M12 10 L7 5 M12 10 L17 5 M12 10 L12 4 M12 10 L6 9 M12 10 L18 9" stroke="rgba(255,255,255,0.85)" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          style={{ animationDelay: '-11s' }}
          className="fm-seed absolute bottom-[19rem] right-[18%] h-[1.5rem] w-[1.5rem] opacity-70 max-[560px]:hidden"
        >
          <path d="M12 10 V21 M12 10 L8 6 M12 10 L16 6 M12 10 L12 5" stroke="rgba(255,255,255,0.8)" strokeWidth="1.1" strokeLinecap="round" />
        </svg>

        {/* Warm sunlight dust motes twinkling above meadow */}
        <span style={{ animationDelay: '0s' }} className="fm-mote absolute bottom-[28rem] left-[22%] h-[0.45rem] w-[0.45rem] rounded-full bg-[#FEF08A]/85" />
        <span style={{ animationDelay: '-1.8s' }} className="fm-mote absolute bottom-[31rem] left-[72%] h-[0.5rem] w-[0.5rem] rounded-full bg-white/85" />
        <span style={{ animationDelay: '-3.1s' }} className="fm-mote absolute bottom-[25rem] left-[91%] h-[0.4rem] w-[0.4rem] rounded-full bg-[#FBCFE8]/90" />

        {/* Two subtle fluttering butterflies on outer sky-meadow margins */}
        <div
          style={{ animationDelay: '-2s' }}
          className="fm-butterfly absolute bottom-[34rem] left-[7%] opacity-85 max-[760px]:hidden"
        >
          <svg viewBox="0 0 28 24" fill="none" className="fm-wing h-[2rem] w-[2.3rem]">
            <path d="M14 12 C9 4, 2 5, 4 12 C6 16, 11 15, 14 13 Z" fill="rgba(255, 240, 248, 0.9)" />
            <path d="M14 12 C19 4, 26 5, 24 12 C22 16, 17 15, 14 13 Z" fill="rgba(255, 240, 248, 0.9)" />
            <path d="M14 13 C10 15, 6 19, 9 21 C11 22, 13 18, 14 14 Z" fill="rgba(251, 207, 232, 0.85)" />
            <path d="M14 13 C18 15, 22 19, 19 21 C17 22, 15 18, 14 14 Z" fill="rgba(251, 207, 232, 0.85)" />
            <line x1="14" y1="8" x2="14" y2="18" stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
        <div
          style={{ animationDelay: '-9s' }}
          className="fm-butterfly absolute bottom-[30rem] right-[8%] opacity-80 max-[760px]:hidden"
        >
          <svg viewBox="0 0 28 24" fill="none" className="fm-wing h-[1.7rem] w-[2rem]">
            <path d="M14 12 C9 4, 2 5, 4 12 C6 16, 11 15, 14 13 Z" fill="rgba(254, 249, 195, 0.88)" />
            <path d="M14 12 C19 4, 26 5, 24 12 C22 16, 17 15, 14 13 Z" fill="rgba(254, 249, 195, 0.88)" />
            <path d="M14 13 C10 15, 6 19, 9 21 C11 22, 13 18, 14 14 Z" fill="rgba(255, 255, 255, 0.85)" />
            <path d="M14 13 C18 15, 22 19, 19 21 C17 22, 15 18, 14 14 Z" fill="rgba(255, 255, 255, 0.85)" />
            <line x1="14" y1="8" x2="14" y2="18" stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Simplified Top Navbar (6.6rem tall) */}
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
            <a
              href="#use-cases"
              className="text-[1.12rem] font-medium uppercase tracking-[0.06em] text-white/90 transition-opacity hover:text-white hover:opacity-100"
            >
              Features
            </a>
            <a
              href="/docs"
              onClick={(e) => {
                e.preventDefault();
                onOpenDocs();
              }}
              className="text-[1.12rem] font-medium uppercase tracking-[0.06em] text-white/90 transition-opacity hover:text-white hover:opacity-100"
            >
              Docs
            </a>
            <a
              href="#faq"
              className="text-[1.12rem] font-medium uppercase tracking-[0.06em] text-white/90 transition-opacity hover:text-white hover:opacity-100"
            >
              FAQ
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-[1rem]">
          <a
            href="/docs"
            onClick={(e) => {
              e.preventDefault();
              onOpenDocs();
            }}
            className="inline-flex h-[4.2rem] items-center rounded-full border border-white/28 px-[1.8rem] text-[1.3rem] font-medium text-white transition-colors hover:bg-white/10 md:hidden"
          >
            Docs
          </a>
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

      {/* Centred User-Friendly Copy Block */}
      <div className="relative z-30 mx-auto mt-[2.4rem] flex max-w-[78rem] flex-col items-center px-[2rem] text-center max-[560px]:mt-[2rem]">
        <div
          style={{ animationDelay: '0s' }}
          className="fm-rise inline-flex h-[3.1rem] items-center gap-[0.9rem] rounded-full border border-white/30 bg-white/10 pl-[0.4rem] pr-[1.4rem]"
        >
          <span className="flex h-[2.3rem] w-[2.3rem] items-center justify-center rounded-full bg-white text-[#165DFF]">
            <Layers className="h-[1.3rem] w-[1.3rem]" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="text-[1.08rem] font-medium tracking-[0.04em] text-white">
            WINDOWS DESKTOP APP · {RELEASE.versionTag.toUpperCase()}
          </span>
        </div>

        <h1
          style={{ animationDelay: '0.07s' }}
          className="fm-rise font-editorial mt-[1.8rem] text-[6.5rem] leading-[0.99] text-white max-[560px]:text-[4.5rem]"
        >
          One smart assistant
          <br />
          that works on your PC
        </h1>

        <p
          style={{ animationDelay: '0.14s' }}
          className="fm-rise mt-[1.4rem] max-w-[54rem] text-[1.42rem] leading-[1.45] text-white/90"
        >
          Ask <span translate="no">KRYTH</span> in plain English to organize or edit your files, run tasks for you, and browse websites side by side—with built-in backups and full control.
        </p>

        <div
          style={{ animationDelay: '0.21s' }}
          className="fm-rise mt-[2rem] flex flex-wrap items-center justify-center gap-[1.4rem] max-[560px]:flex-col max-[560px]:gap-[1rem]"
        >
          <a
            href="#download"
            className="inline-flex h-[4.4rem] items-center gap-[0.8rem] rounded-full bg-white px-[2.4rem] text-[1.35rem] font-medium text-[#111827] shadow-[0_8px_24px_rgba(9,24,92,0.22)] transition-colors hover:bg-white/92"
          >
            <Download className="h-[1.45rem] w-[1.45rem]" strokeWidth={1.9} aria-hidden="true" />
            <span>Download for Windows ({RELEASE.size})</span>
          </a>
          <a
            href="#use-cases"
            className="inline-flex h-[4.4rem] items-center justify-center rounded-full border border-white/40 bg-white/10 px-[2.2rem] text-[1.3rem] font-medium text-white transition-colors hover:bg-white/18"
          >
            See What It Does
          </a>
        </div>

        <p
          style={{ animationDelay: '0.26s' }}
          className="fm-rise mt-[1.1rem] text-[1.18rem] font-medium text-white/82"
        >
          Windows 10/11 (64-bit) · Open Source · Runs locally with auto-backups
        </p>
      </div>

      {/* Authentic Light-Only KRYTH Desktop App Window (z-10 behind rolling WebGL grass hills z-20) */}
      <div
        id="workspace-canvas"
        className="fm-dash-rise absolute left-1/2 top-[41.8rem] z-10 w-[104rem] -translate-x-1/2 max-[900px]:w-[74rem] max-[560px]:top-[47.5rem] max-[560px]:w-[42rem]"
      >
        <div
          ref={dashRef}
          style={{
            backgroundColor: theme.shellBg,
            borderColor: 'rgba(255, 255, 255, 0.55)',
            color: theme.textPrimary,
            transform: 'perspective(160rem) rotateX(0deg) rotateY(0deg)',
            boxShadow: '0 2.8rem 7rem -1.2rem rgba(9, 24, 92, 0.52), 0 0 0 1px rgba(17, 24, 39, 0.08)',
          }}
          className="flex h-[46.5rem] w-full flex-col overflow-hidden border text-left max-[560px]:h-[41.5rem]"
        >
          {/* KRYTH Desktop Titlebar */}
          <div
            style={{
              backgroundColor: theme.titlebarBg,
              borderColor: theme.sidebarBorder,
              backgroundImage:
                'radial-gradient(45% 180% at 52% 0%, rgba(22, 163, 74, 0.08), rgba(22, 93, 255, 0.06) 50%, transparent 100%)',
            }}
            className="flex h-[3.2rem] shrink-0 items-center justify-between border-b px-[1.2rem]"
          >
            <div className="flex items-center gap-[0.65rem]">
              <img src="/brand/kryth-logo.png" alt="" className="h-[1.55rem] w-[1.55rem]" />
              <span translate="no" className="text-[1.2rem] font-semibold tracking-tight">
                KRYTH
              </span>
              <span style={{ color: theme.textMuted }} className="hidden text-[1.02rem] sm:inline">
                Windows Workspace
              </span>
            </div>

            <div className="flex items-center gap-[1rem]">
              <div
                aria-hidden="true"
                style={{ color: theme.textMuted }}
                className="hidden items-center gap-[1rem] min-[640px]:flex"
              >
                <Minus className="h-[1.15rem] w-[1.15rem]" />
                <Square className="h-[1rem] w-[1rem]" />
                <X className="h-[1.15rem] w-[1.15rem]" />
              </div>
            </div>
          </div>

          {/* 3-Pane Window Body */}
          <div className="flex min-h-0 flex-1">
            {/* Left Sidebar */}
            <aside
              style={{
                backgroundColor: theme.sidebarBg,
                borderColor: theme.sidebarBorder,
              }}
              className="flex w-[18.2rem] shrink-0 flex-col border-r p-[1rem] transition-colors duration-200 max-[560px]:w-[12.4rem] max-[560px]:p-[0.8rem]"
            >
              <div className="mb-[0.6rem] flex items-center justify-end">
                <ChevronLeft style={{ color: theme.textMuted }} className="h-[1.3rem] w-[1.3rem]" aria-hidden="true" />
              </div>

              <button
                type="button"
                onClick={() => {
                  setCenterView('home');
                  setActiveNav('Tasks');
                }}
                style={{
                  borderColor: theme.composerBorder,
                  backgroundColor: '#FFFFFF',
                  color: theme.textPrimary,
                }}
                className="flex w-full items-center gap-[0.6rem] rounded-[6px] border px-[0.9rem] py-[0.52rem] text-[1.15rem] font-medium transition-opacity hover:opacity-90"
              >
                <Plus className="h-[1.25rem] w-[1.25rem]" aria-hidden="true" />
                <span>New Task</span>
              </button>

              <div className="mt-[0.85rem] space-y-[0.18rem] text-[1.12rem]">
                {[
                  { id: 'Search' as const, Icon: Search, label: 'Search', onClick: () => setCenterView('home') },
                  { id: 'Tasks' as const, Icon: Workflow, label: 'Saved Routines', onClick: () => setCenterView('execution') },
                  { id: 'Addons' as const, Icon: Sparkles, label: 'Tools & Add-ons', onClick: () => setCenterView('home') },
                  { id: 'Backups' as const, Icon: Database, label: 'Restore Points', onClick: () => { setCenterView('execution'); setRightOpen(true); setRightTab('diff'); } },
                ].map(({ id, Icon, label, onClick }) => {
                  const selected = activeNav === id && centerView !== 'settings';
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setActiveNav(id);
                        onClick();
                      }}
                      style={{
                        backgroundColor: selected ? theme.selectedBg : 'transparent',
                        color: selected ? theme.selectedText : theme.textSecondary,
                      }}
                      className="flex w-full items-center gap-[0.7rem] rounded-[6px] px-[0.75rem] py-[0.45rem] text-left font-medium transition-colors"
                    >
                      <Icon className="h-[1.25rem] w-[1.25rem] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Folders List */}
              <div className="mt-[1rem]">
                <div style={{ color: theme.textMuted }} className="flex items-center justify-between px-[0.75rem] text-[0.98rem] font-medium">
                  <span>Folders</span>
                  <Plus className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
                </div>
                <div className="mt-[0.3rem] space-y-[0.18rem] text-[1.12rem]">
                  {(['website-project', 'daily-notes'] as const).map((proj) => {
                    const active = activeFolder === proj;
                    return (
                      <button
                        key={proj}
                        type="button"
                        onClick={() => {
                          setActiveFolder(proj);
                          setCenterView('execution');
                        }}
                        style={{
                          backgroundColor: active ? theme.selectedBg : 'transparent',
                          color: active ? theme.selectedText : theme.textSecondary,
                        }}
                        className="flex w-full items-center gap-[0.65rem] rounded-[6px] px-[0.75rem] py-[0.42rem] text-left font-medium"
                      >
                        <FolderOpen className="h-[1.2rem] w-[1.2rem] shrink-0" aria-hidden="true" />
                        <span className="truncate">{proj}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recent Chats */}
              <div className="mt-[0.9rem] hidden min-h-0 flex-1 overflow-hidden min-[561px]:block">
                <div style={{ color: theme.textMuted }} className="px-[0.75rem] text-[0.98rem] font-medium">
                  Recent Chats
                </div>
                <div className="mt-[0.3rem] space-y-[0.15rem] text-[1.05rem]">
                  <button
                    type="button"
                    onClick={() => setCenterView('execution')}
                    style={{
                      backgroundColor: theme.subtleBg,
                      color: theme.textPrimary,
                    }}
                    className="block w-full truncate rounded-[6px] px-[0.75rem] py-[0.42rem] text-left font-medium"
                  >
                    Update website headline cleanly...
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCenterView('execution');
                      setRightOpen(true);
                      setRightTab('browser');
                    }}
                    style={{ color: theme.textMuted }}
                    className="block w-full truncate rounded-[6px] px-[0.75rem] py-[0.4rem] text-left hover:opacity-90"
                  >
                    Browse pricing options side by side
                  </button>
                </div>
              </div>

              {/* Bottom Settings + Status */}
              <div style={{ borderColor: theme.sidebarBorder }} className="mt-auto border-t pt-[0.65rem]">
                <button
                  type="button"
                  onClick={() => {
                    setActiveNav('Settings');
                    setCenterView('settings');
                  }}
                  style={{
                    backgroundColor: centerView === 'settings' ? theme.selectedBg : 'transparent',
                    color: centerView === 'settings' ? theme.selectedText : theme.textSecondary,
                  }}
                  className="flex w-full items-center gap-[0.65rem] rounded-[6px] px-[0.75rem] py-[0.4rem] text-left text-[1.12rem] font-medium"
                >
                  <Settings className="h-[1.2rem] w-[1.2rem] shrink-0" aria-hidden="true" />
                  <span>Settings</span>
                </button>
                <div className="mt-[0.25rem] flex items-center gap-[0.55rem] px-[0.75rem] text-[1rem] font-medium text-[#16A34A]">
                  <span className="h-[0.6rem] w-[0.6rem] rounded-full bg-[#16A34A]" aria-hidden="true" />
                  <span>Ready to work</span>
                </div>
              </div>
            </aside>

            {/* Center Pane */}
            <div className="flex min-w-0 flex-1 flex-col">
              {/* Top Header */}
              <div
                style={{ borderColor: theme.sidebarBorder }}
                className="flex h-[4rem] shrink-0 items-center justify-between gap-[0.8rem] border-b px-[1.4rem]"
              >
                <div style={{ color: theme.textMuted }} className="flex min-w-0 items-center gap-[0.55rem] truncate text-[1.12rem]">
                  <FolderOpen className="h-[1.25rem] w-[1.25rem] shrink-0" aria-hidden="true" />
                  <span className="truncate font-medium">{activeFolder}</span>
                  <ChevronRight className="h-[1.1rem] w-[1.1rem] shrink-0" aria-hidden="true" />
                  <span style={{ color: theme.textPrimary }} className="truncate font-medium">
                    {centerView === 'home'
                      ? 'Start Something New'
                      : centerView === 'settings'
                        ? 'AI Models & Keys'
                        : activePromptBubble}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-[0.6rem]">
                  <button
                    type="button"
                    aria-pressed={showThinking}
                    onClick={() => setShowThinking((r) => !r)}
                    style={{
                      borderColor: theme.cardBorder,
                      backgroundColor: showThinking ? theme.selectedBg : theme.cardBg,
                      color: showThinking ? theme.selectedText : theme.textSecondary,
                    }}
                    className="inline-flex items-center gap-[0.45rem] rounded-[6px] border px-[0.8rem] py-[0.32rem] text-[1.05rem] font-medium"
                  >
                    {showThinking ? <Eye className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" /> : <EyeOff className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />}
                    <span className="max-[560px]:hidden">Show Plan</span>
                  </button>
                  <button
                    type="button"
                    aria-label={rightOpen ? 'Hide side viewer' : 'Show side viewer'}
                    onClick={() => setRightOpen((o) => !o)}
                    style={{
                      borderColor: theme.cardBorder,
                      color: theme.textSecondary,
                    }}
                    className="hidden h-[2.6rem] w-[2.6rem] items-center justify-center rounded-[6px] border hover:opacity-80 min-[901px]:inline-flex"
                  >
                    {rightOpen ? <PanelRightClose className="h-[1.25rem] w-[1.25rem]" /> : <PanelRightOpen className="h-[1.25rem] w-[1.25rem]" />}
                  </button>
                </div>
              </div>

              {/* Center Views */}
              {centerView === 'home' && (
                <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-[2rem] py-[1.4rem]">
                  <div className="flex items-center gap-[0.6rem] text-[1.15rem] font-medium" style={{ color: theme.textSecondary }}>
                    <img src="/brand/kryth-logo.png" alt="" className="h-[1.8rem] w-[1.8rem]" />
                    <span>KRYTH Workspace</span>
                  </div>
                  <h2 className="mt-[0.55rem] text-[2.2rem] font-semibold tracking-[-0.02em]">
                    What would you like to do?
                  </h2>
                  <p style={{ color: theme.textMuted }} className="mt-[0.35rem] max-w-[38rem] text-center text-[1.1rem]">
                    Pick any example below to see how KRYTH handles files, checks pages, and keeps backups.
                  </p>
                  <div className="mt-[1.4rem] grid w-full max-w-[48rem] grid-cols-2 gap-[0.8rem] max-[560px]:grid-cols-1">
                    {HOME_STARTERS.map((item) => (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => triggerTaskRun(item.prompt, item.tab)}
                        style={{
                          borderColor: theme.cardBorder,
                          backgroundColor: theme.cardBg,
                        }}
                        className="group rounded-[8px] border p-[1rem] text-left transition-colors hover:border-[#165DFF]"
                      >
                        <div className="flex items-center justify-between text-[1.15rem] font-medium">
                          <span>{item.title}</span>
                          <ArrowRight className="h-[1.15rem] w-[1.15rem] opacity-50 group-hover:text-[#165DFF] group-hover:opacity-100" aria-hidden="true" />
                        </div>
                        <p style={{ color: theme.textMuted }} className="mt-[0.25rem] line-clamp-2 text-[1.02rem]">
                          {item.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {centerView === 'settings' && (
                <div className="flex min-h-0 flex-1 flex-col gap-[1rem] overflow-hidden p-[1.6rem]">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[1.45rem] font-semibold">AI Models &amp; Keys</div>
                      <div style={{ color: theme.textMuted }} className="text-[1.08rem]">
                        Keys stay safely locked on your Windows PC · Zero tracking
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-[0.45rem] rounded-full bg-[#F0FDF4] px-[0.9rem] py-[0.25rem] text-[1.05rem] font-medium text-[#15803D]">
                      <span className="h-[0.55rem] w-[0.55rem] rounded-full bg-[#16A34A]" />
                      Connected
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-[0.8rem] sm:grid-cols-2">
                    {[
                      { name: 'OpenAI (GPT)', status: 'Ready', detail: 'Use your own personal key', badgeColor: '#F0FDF4', textColor: '#15803D' },
                      { name: 'Google Gemini', status: 'Ready', detail: 'Fast multimodal everyday tasks', badgeColor: '#F0FDF4', textColor: '#15803D' },
                      { name: 'Anthropic Claude', status: 'Active', detail: 'Saved safely in Windows Vault', badgeColor: '#EEF4FF', textColor: '#165DFF' },
                      { name: 'Local Offline AI', status: 'Private', detail: 'Works 100% offline with Ollama', badgeColor: '#F0FDF4', textColor: '#15803D' },
                    ].map((prov) => (
                      <div
                        key={prov.name}
                        style={{
                          borderColor: theme.cardBorder,
                          backgroundColor: theme.cardBg,
                        }}
                        className="rounded-[8px] border p-[1rem]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[1.18rem] font-medium">{prov.name}</span>
                          <span
                            style={{ backgroundColor: prov.badgeColor, color: prov.textColor }}
                            className="rounded-full px-[0.7rem] py-[0.15rem] text-[0.98rem] font-medium"
                          >
                            {prov.status}
                          </span>
                        </div>
                        <div style={{ color: theme.textMuted }} className="mt-[0.35rem] truncate text-[1.02rem]">
                          {prov.detail}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {centerView === 'execution' && (
                <div className="flex min-h-0 flex-1 flex-col justify-between p-[1.4rem] max-[560px]:p-[1rem]">
                  <div className="space-y-[0.85rem] overflow-hidden">
                    <div className="flex justify-end">
                      <div
                        style={{
                          backgroundColor: theme.subtleBg,
                          color: theme.textPrimary,
                        }}
                        className="max-w-[82%] rounded-[8px] px-[1.2rem] py-[0.7rem] text-[1.15rem] leading-[1.4]"
                      >
                        {activePromptBubble}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowThinking((r) => !r)}
                      style={{
                        borderColor: theme.cardBorder,
                        color: theme.textMuted,
                      }}
                      className="flex w-full items-center justify-between rounded-[6px] border px-[1rem] py-[0.45rem] text-left text-[1.08rem]"
                    >
                      <span className="inline-flex items-center gap-[0.5rem]">
                        <ChevronRight className={`h-[1.1rem] w-[1.1rem] transition-transform ${showThinking ? 'rotate-90' : ''}`} />
                        <span>Planned 3 clear steps</span>
                      </span>
                      <span className="text-[0.98rem]">Verified locally</span>
                    </button>

                    {showThinking && (
                      <div
                        style={{
                          borderColor: theme.cardBorder,
                          backgroundColor: theme.subtleBg,
                          color: theme.textSecondary,
                        }}
                        className="rounded-[6px] border px-[1rem] py-[0.6rem] text-[1.02rem] leading-[1.45]"
                      >
                        1. Save a backup point · 2. Update the chosen files · 3. Check the result in side browser
                      </div>
                    )}

                    {/* Clean Action Rows */}
                    <div className="space-y-[0.3rem]">
                      {steps.map((step) => {
                        const Icon =
                          step.targetTab === 'browser'
                            ? Globe
                            : step.targetTab === 'conpty'
                              ? Terminal
                              : step.label === 'Read folder'
                                ? FileText
                                : FileCode2;
                        const activeTarget = rightOpen && rightTab === step.targetTab;
                        return (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => {
                              setRightOpen(true);
                              setRightTab(step.targetTab);
                            }}
                            style={{
                              backgroundColor: activeTarget ? theme.selectedBg : 'transparent',
                            }}
                            className="flex w-full items-center justify-between gap-[0.8rem] rounded-[6px] px-[0.7rem] py-[0.42rem] text-left text-[1.1rem] transition-colors hover:opacity-90"
                          >
                            <span className="flex min-w-0 items-center gap-[0.55rem]">
                              <Icon style={{ color: activeTarget ? '#165DFF' : theme.textMuted }} className="h-[1.2rem] w-[1.2rem] shrink-0" />
                              <span className="shrink-0 whitespace-nowrap font-medium">{step.label}</span>
                              <span style={{ color: theme.textMuted }} className="truncate text-[1.04rem]">
                                {step.detail}
                              </span>
                            </span>
                            <span className="flex shrink-0 items-center gap-[0.5rem] text-[1rem]">
                              <span style={{ color: theme.textMuted }}>{step.duration}</span>
                              <Check className="h-[1.1rem] w-[1.1rem] text-[#16A34A]" />
                              <span className="hidden font-medium text-[#165DFF] sm:inline">
                                {step.tag}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div
                      style={{
                        backgroundColor:
                          runState === 'running'
                            ? theme.selectedBg
                            : '#F0FDF4',
                        color:
                          runState === 'running'
                            ? theme.selectedText
                            : '#15803D',
                      }}
                      className="inline-flex w-full items-center gap-[0.55rem] rounded-[6px] px-[1rem] py-[0.48rem] text-[1.08rem] font-medium"
                    >
                      {runState === 'running' ? (
                        <>
                          <span className="h-[0.65rem] w-[0.65rem] rounded-full bg-[#165DFF]" />
                          <span>Working on your request…</span>
                        </>
                      ) : (
                        <>
                          <Check className="h-[1.15rem] w-[1.15rem]" />
                          <span>Finished cleanly · Restore point saved</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Interactive User Composer */}
                  <form
                    onSubmit={handleComposerSubmit}
                    style={{
                      backgroundColor: theme.composerBg,
                      borderColor: theme.composerBorder,
                      boxShadow: '0 2px 10px rgba(17, 24, 39, 0.05)',
                    }}
                    className="mt-[0.9rem] rounded-[12px] border p-[0.85rem]"
                  >
                    <input
                      type="text"
                      value={promptText}
                      onChange={(e) => setPromptText(e.target.value)}
                      placeholder="Ask KRYTH to edit files, check pages, or explain your folder..."
                      aria-label="Ask KRYTH"
                      style={{ color: theme.textPrimary }}
                      className="w-full bg-transparent text-[1.12rem] placeholder:text-[#6B7280] focus:outline-none"
                    />
                    <div className="mt-[0.65rem] flex items-center justify-between gap-[0.6rem]">
                      <div style={{ color: theme.textMuted }} className="flex items-center gap-[0.7rem] text-[1rem]">
                        <Paperclip className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                        <AtSign className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                        <span
                          style={{ backgroundColor: theme.subtleBg, color: theme.textSecondary }}
                          className="rounded-[5px] px-[0.55rem] py-[0.15rem] text-[0.98rem]"
                        >
                          {activeFolder}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setControlMode((m) =>
                              m === 'Edit with Backups'
                                ? 'Browser Mode'
                                : m === 'Browser Mode'
                                  ? 'Ask Before Edits'
                                  : m === 'Ask Before Edits'
                                    ? 'Auto Mode'
                                    : 'Edit with Backups'
                            )
                          }
                          style={{ borderColor: theme.cardBorder, color: theme.textSecondary }}
                          className="hidden items-center gap-[0.35rem] rounded-full border px-[0.65rem] py-[0.15rem] text-[0.98rem] font-medium sm:inline-flex"
                        >
                          <span>{controlMode}</span>
                          <ChevronDown className="h-[0.95rem] w-[0.95rem]" />
                        </button>
                      </div>

                      <div className="flex items-center gap-[0.6rem]">
                        <span
                          style={{ backgroundColor: theme.subtleBg, color: theme.textSecondary }}
                          className="hidden rounded-full px-[0.7rem] py-[0.2rem] text-[0.95rem] lg:inline"
                        >
                          Your AI Model
                        </span>
                        <button
                          type="submit"
                          aria-label="Send message to KRYTH"
                          className="flex h-[2.4rem] w-[2.4rem] items-center justify-center rounded-full bg-[#165DFF] text-white transition-colors hover:bg-[#0E4FD8]"
                        >
                          <ArrowUp className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Right Side Viewer */}
            {rightOpen && (
              <aside
                style={{
                  backgroundColor: theme.shellBg,
                  borderColor: theme.sidebarBorder,
                }}
                className="hidden w-[30rem] shrink-0 flex-col border-l min-[901px]:flex"
              >
                <div
                  style={{ borderColor: theme.sidebarBorder }}
                  className="flex h-[4rem] shrink-0 items-center gap-[0.35rem] border-b px-[0.8rem] text-[1.08rem]"
                >
                  {(
                    [
                      { id: 'browser' as RightTab, label: 'Browser', Icon: Globe },
                      { id: 'diff' as RightTab, label: 'Changes', Icon: FileCode2 },
                      { id: 'conpty' as RightTab, label: 'Activity', Icon: Terminal },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const selected = rightTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setRightTab(id)}
                        style={{
                          backgroundColor: selected ? theme.subtleBg : 'transparent',
                          color: selected ? theme.textPrimary : theme.textMuted,
                        }}
                        className="inline-flex items-center gap-[0.4rem] rounded-[6px] px-[0.75rem] py-[0.38rem] font-medium transition-colors"
                      >
                        <Icon className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="min-h-0 flex-1 p-[0.9rem]">
                  {rightTab === 'browser' && (
                    <div className="flex h-full flex-col gap-[0.7rem]">
                      <div
                        style={{
                          borderColor: theme.cardBorder,
                          backgroundColor: theme.subtleBg,
                        }}
                        className="flex items-center gap-[0.55rem] rounded-[6px] border px-[0.75rem] py-[0.38rem] text-[1.02rem]"
                      >
                        <RotateCcw style={{ color: theme.textMuted }} className="h-[1.1rem] w-[1.1rem] shrink-0" />
                        <span className="shrink-0 font-medium text-[#165DFF]">Ask KRYTH</span>
                        <span style={{ color: theme.textSecondary }} className="truncate">
                          my-website-preview.local
                        </span>
                      </div>

                      <div
                        style={{
                          backgroundColor: '#F8FAFF',
                          boxShadow: 'inset 0 0 0 2px rgba(22, 93, 255, 0.55)',
                        }}
                        className="relative flex flex-1 flex-col justify-between rounded-[6px] p-[1.1rem]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-[0.45rem] rounded-full bg-[#165DFF] px-[0.8rem] py-[0.2rem] text-[0.95rem] font-medium text-white">
                            <span className="h-[0.5rem] w-[0.5rem] rounded-full bg-[#4ADE80]" />
                            <span>Assistant controlling page</span>
                          </span>
                          <span style={{ color: theme.textMuted }} className="text-[0.95rem]">
                            Side Tab
                          </span>
                        </div>

                        <div
                          style={{
                            borderColor: theme.cardBorder,
                            backgroundColor: theme.shellBg,
                          }}
                          className="space-y-[0.5rem] rounded-[6px] border p-[0.9rem]"
                        >
                          <div className="flex items-center justify-between text-[1.05rem] font-medium">
                            <span className="text-[#165DFF]">Preview Check Complete</span>
                            <span className="text-[#16A34A]">Ready</span>
                          </div>
                          <div style={{ color: theme.textSecondary }} className="text-[1.02rem] leading-[1.35]">
                            Built-in browser stays separate from your personal browser and never interrupts your mouse.
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {rightTab === 'diff' && (
                    <div
                      style={{
                        borderColor: theme.cardBorder,
                        backgroundColor: theme.cardBg,
                      }}
                      className="flex h-full flex-col overflow-hidden rounded-[6px] border text-[1.05rem]"
                    >
                      <div
                        style={{ borderColor: theme.cardBorder, color: theme.textMuted }}
                        className="flex items-center justify-between border-b px-[0.9rem] py-[0.45rem]"
                      >
                        <span className="font-medium">Before &amp; After</span>
                        <span className="text-[#165DFF]">Saved Backup</span>
                      </div>
                      <div className="space-y-[0.35rem] p-[0.75rem] leading-[1.5]">
                        <div className="rounded-[4px] bg-[#FDECEA] px-[0.6rem] py-[0.25rem] text-[#B3261E]">
                          − Old title: Team Automation Tool
                        </div>
                        <div className="rounded-[4px] bg-[#E8F3FF] px-[0.6rem] py-[0.25rem] text-[#0B6B2C]">
                          + New title: Smart Windows Assistant
                        </div>
                      </div>
                      <div className="mt-auto border-t border-[#E5E6EB]/40 px-[0.9rem] py-[0.55rem] text-[#16A34A]">
                        ✓ Automatic restore point saved (1-click Undo)
                      </div>
                    </div>
                  )}

                  {rightTab === 'conpty' && (
                    <div className="flex h-full flex-col rounded-[6px] bg-[#0B1222] p-[1.1rem] text-[1.05rem] leading-[1.6] text-[#CBD5E1]">
                      <div className="font-medium text-[#60A5FA]">Recent Completed Checks</div>
                      <div className="mt-[0.4rem] text-[#4ADE80]">✓ Scanned folder safely (stayed inside folder)</div>
                      <div className="text-[#4ADE80]">✓ Saved restore backup before editing</div>
                      <div className="text-[#4ADE80]">✓ Verified preview page links</div>
                      <div className="mt-auto inline-flex items-center gap-[0.4rem] text-[#94A3B8]">
                        <ShieldCheck className="h-[1.15rem] w-[1.15rem] text-[#4ADE80]" />
                        <span>Everything finished on your PC</span>
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </div>

      {/* Cursor-Driven WebGL Grass Hills Layer */}
      <GrassHillsCanvas cursorNormX={cursorNorm.x} cursorNormY={cursorNorm.y} />

      {/* User-Friendly Capabilities Marquee over the grass */}
      <div
        style={{
          maskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
        className="pointer-events-none absolute inset-x-0 bottom-[4.4rem] z-30 overflow-hidden"
      >
        <div className="fm-marquee-track items-center gap-[7.6rem] pr-[7.6rem]">
          {[...USER_BENEFITS_MARQUEE, ...USER_BENEFITS_MARQUEE, ...USER_BENEFITS_MARQUEE].map((cap, idx) => (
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
