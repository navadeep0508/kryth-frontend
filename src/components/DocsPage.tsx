import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Download,
  FolderLock,
  Globe,
  Layers,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { RELEASE } from '../data/releaseData';

interface GuideChapter {
  id: string;
  number: string;
  title: string;
  category: string;
  scope: string;
  summary: string;
  steps: string[];
  details: Array<{ label: string; answer: string }>;
  tipLabel: string;
  tipCommand: string;
}

const GUIDE_CHAPTERS: GuideChapter[] = [
  {
    id: 'getting-started',
    number: '01',
    title: 'Getting Started on Windows',
    category: 'Setup & First Run',
    scope: `Windows 10 / 11 · ${RELEASE.versionTag}`,
    summary:
      'Installing KRYTH takes under two minutes and needs no administrator password. Pick a folder on your PC, connect any AI account or offline model, and start asking in plain English.',
    steps: [
      'Download the Windows installer',
      'Open KRYTH from Start Menu',
      'Connect an AI provider',
      'Pick a folder to work in',
    ],
    details: [
      {
        label: 'No admin rights needed',
        answer: 'KRYTH installs directly for your Windows user account without changing system-wide Windows settings.',
      },
      {
        label: 'Windows SmartScreen note',
        answer:
          'Because v0.1.0 is a new community release, Windows Defender may ask to confirm first launch. Verify the download first, then click "More info" -> "Run anyway".',
      },
      {
        label: 'Wait for green light',
        answer: 'Give KRYTH ~5 seconds on first open until "Ready to work" shows green at the bottom-left.',
      },
    ],
    tipLabel: 'Optional safety check in Windows PowerShell before installing',
    tipCommand: `Get-FileHash .\\${RELEASE.installer} -Algorithm SHA256`,
  },
  {
    id: 'control-modes',
    number: '02',
    title: 'Choosing How Much Control You Give AI',
    category: 'Permissions & Control',
    scope: 'Safety Modes',
    summary:
      'You never have to guess what an AI assistant will touch. Switch between four simple modes anytime so KRYTH either explains ideas first, previews file edits, or works step by step.',
    steps: ['Ask Before Edits', 'Review Only (No Changes)', 'Edit with Backups', 'Auto Mode'],
    details: [
      {
        label: 'Review Only Mode',
        answer: 'KRYTH can read files and answer questions, but cannot edit anything or run actions on your PC.',
      },
      {
        label: 'Ask Before Edits',
        answer: 'Shows every proposed file edit or website action clearly so you approve it with one click.',
      },
      {
        label: 'Stop anytime',
        answer: 'Hit Stop at any second to halt what KRYTH is doing immediately without losing your chat history.',
      },
    ],
    tipLabel: 'Switch anytime from the bottom bar of KRYTH',
    tipCommand: 'Modes: Ask Before Edits | Review Only | Edit with Backups | Auto Mode',
  },
  {
    id: 'backups-privacy',
    number: '03',
    title: 'Automatic Backups & Folder Privacy',
    category: 'Privacy & Undo',
    scope: '100% Local on Your PC',
    summary:
      'KRYTH is strictly locked inside the specific folder you choose. It cannot wander across your Windows C: drive or touch unrelated personal folders, and it saves an automatic restore point before changing any file.',
    steps: [
      'Locked to chosen folder',
      'Saves restore backup',
      'Shows before & after',
      'One-click Undo anytime',
    ],
    details: [
      {
        label: 'Your folders stay private',
        answer: 'KRYTH only sees the folder you explicitly select. Personal documents outside that folder stay completely off-limits.',
      },
      {
        label: 'Instant Undo',
        answer: 'Every time KRYTH updates a file, a snapshot backup is saved first so you can roll back cleanly in one click.',
      },
      {
        label: 'Zero hidden tracking',
        answer: 'KRYTH collects no usage analytics or telemetry. Your API key stays locked safely inside Windows.',
      },
    ],
    tipLabel: 'Built-in safety promise',
    tipCommand: 'Zero telemetry · Automatic pre-edit backups · Strictly stays inside your chosen folder',
  },
  {
    id: 'side-browser',
    number: '04',
    title: 'Using the Built-in Side Browser',
    category: 'Web & Research',
    scope: 'Private Side Tab',
    summary:
      'Instead of taking over your personal browser tabs or moving your physical mouse cursor, KRYTH opens its own dedicated web tab right next to your conversation so you can watch every click and page check.',
    steps: [
      'Stays hidden until needed',
      'Opens its own clean tab',
      'Shows blue frame when active',
      'Never touches personal logins',
    ],
    details: [
      {
        label: 'Why the blue border appears',
        answer: 'Whenever KRYTH is actively reading or clicking inside the side browser, a gentle blue outline reads "Assistant controlling page".',
      },
      {
        label: 'Your mouse stays yours',
        answer: 'Keep typing, switching windows, or browsing Chrome/Edge normally while KRYTH handles tasks inside its own side tab.',
      },
      {
        label: 'Take over anytime',
        answer: 'Click straight inside the side tab yourself whenever you want to type, scroll, or sign in manually.',
      },
    ],
    tipLabel: 'Try asking KRYTH in plain English',
    tipCommand: '"Open localhost preview in the side browser and check that nothing looks broken."',
  },
  {
    id: 'models-troubleshooting',
    number: '05',
    title: 'Connecting AI Accounts & Troubleshooting',
    category: 'Models & Fixes',
    scope: 'Cloud or Offline AI',
    summary:
      'Use your existing OpenAI, Google Gemini, Anthropic Claude, or NVIDIA key—or stay 100% offline using local models like Ollama or LM Studio with zero monthly subscriptions to KRYTH.',
    steps: [
      'Open Settings -> AI Keys',
      'Pick Cloud or Offline AI',
      'Click Test & Save',
      'Restart connection if stuck',
    ],
    details: [
      {
        label: 'Bring your own key',
        answer: 'No KRYTH markup or subscription—pay only your chosen AI provider, or use free tiers and local offline models.',
      },
      {
        label: 'Run completely offline',
        answer: 'Choose Ollama or LM Studio in Settings to work without internet using models downloaded onto your own PC.',
      },
      {
        label: 'Quick fix if disconnected',
        answer: 'If the bottom-left light ever shows Offline, click Retry or Restart Connection in Settings without losing your chats.',
      },
    ],
    tipLabel: 'Supported providers inside Settings',
    tipCommand: 'OpenAI · Google Gemini · Claude · NVIDIA NIM · Groq · OpenRouter · Ollama (Offline)',
  },
];

interface DocsPageProps {
  onBackHome: () => void;
  onJumpToDownload: () => void;
}

export function DocsPage({ onBackHome, onJumpToDownload }: DocsPageProps) {
  const [activeId, setActiveId] = useState<string>('getting-started');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeIndex = GUIDE_CHAPTERS.findIndex((c) => c.id === activeId);
  const current = GUIDE_CHAPTERS[activeIndex >= 0 ? activeIndex : 0];

  const handleCopyTip = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#111827]">
      {/* Dedicated Top Bar for Docs Page */}
      <header className="sticky top-0 z-40 border-b border-[#E5E6EB] bg-white/95 px-[4.4rem] backdrop-blur-xs max-[900px]:px-[2.4rem]">
        <div className="mx-auto flex h-[6.6rem] max-w-[136rem] items-center justify-between gap-[2rem]">
          <div className="flex items-center gap-[2.2rem]">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-[0.8rem] text-[#111827] hover:text-[#165DFF]"
            >
              <ArrowLeft className="h-[1.6rem] w-[1.6rem]" aria-hidden="true" />
              <span className="text-[1.35rem] font-medium">Back to Home</span>
            </button>

            <span className="hidden h-[2rem] w-px bg-[#E5E6EB] sm:inline-block" aria-hidden="true" />

            <div className="hidden items-center gap-[0.8rem] sm:flex">
              <span className="flex h-[2.8rem] w-[2.8rem] items-center justify-center rounded-full bg-[#EEF4FF] p-[0.35rem]">
                <img src="/brand/kryth-logo.png" alt="" className="h-full w-full object-contain" />
              </span>
              <span translate="no" className="text-[1.6rem] font-semibold tracking-tight">
                KRYTH
              </span>
              <span className="rounded-full bg-[#F2F3F5] px-[1rem] py-[0.2rem] text-[1.1rem] font-medium text-[#454D5F]">
                User Guide
              </span>
            </div>
          </div>

          <div className="flex items-center gap-[1rem]">
            <button
              type="button"
              onClick={onJumpToDownload}
              className="inline-flex h-[4rem] items-center gap-[0.7rem] rounded-full bg-[#165DFF] px-[2rem] text-[1.28rem] font-medium text-white transition-colors hover:bg-[#0E4FD8]"
            >
              <Download className="h-[1.45rem] w-[1.45rem]" aria-hidden="true" />
              <span>Download v{RELEASE.version}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main User Guide Content */}
      <main id="main-content" className="px-[4.4rem] py-[6.4rem] max-[900px]:px-[2.4rem] max-[900px]:py-[4.8rem]">
        <div className="mx-auto max-w-[136rem]">
          {/* Docs Hero Title */}
          <div className="flex flex-col justify-between gap-[2.4rem] min-[901px]:flex-row min-[901px]:items-end">
            <div>
              <div className="inline-flex h-[3.4rem] items-center gap-[0.9rem] rounded-full border border-[#D0D4DC] bg-white pl-[0.4rem] pr-[1.5rem]">
                <span className="flex h-[2.6rem] w-[2.6rem] items-center justify-center rounded-full bg-[#165DFF] text-white">
                  <BookOpen className="h-[1.3rem] w-[1.3rem]" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="text-[1.12rem] font-semibold tracking-[0.06em] text-[#111827]">
                  USER DOCUMENTATION
                </span>
              </div>
              <h1 className="font-editorial mt-[2rem] text-[5.4rem] leading-[0.98] text-[#111827] max-[560px]:text-[4rem]">
                Everything KRYTH does,
                <br />
                explained simply
              </h1>
            </div>

            <p className="max-w-[44rem] text-[1.7rem] leading-[1.45] text-[#454D5F]">
              Step-by-step guides for installing KRYTH on Windows, managing approvals and backups, using the side browser, and connecting your favorite AI models.
            </p>
          </div>

          {/* 2-Column Guide Reader */}
          <div className="mt-[4.8rem] grid grid-cols-1 gap-[2.4rem] min-[901px]:grid-cols-[31rem_1fr]">
            {/* Left Guide Index */}
            <div className="space-y-[1.8rem] self-start min-[901px]:sticky min-[901px]:top-[9rem]">
              <nav aria-label="User guide chapters" className="border border-[#E5E6EB] bg-white p-[1.2rem]">
                <div className="px-[1rem] pb-[0.8rem] text-[1.08rem] font-semibold tracking-[0.06em] text-[#6B7280]">
                  TOPICS (01–05)
                </div>
                <div className="space-y-[0.35rem]">
                  {GUIDE_CHAPTERS.map((doc) => {
                    const selected = doc.id === current.id;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => setActiveId(doc.id)}
                        className={`flex w-full items-start gap-[1.1rem] border-l-2 px-[1.2rem] py-[1rem] text-left transition-colors ${
                          selected
                            ? 'border-[#165DFF] bg-[#EEF4FF] text-[#111827]'
                            : 'border-transparent bg-transparent text-[#454D5F] hover:bg-[#F9FAFB] hover:text-[#111827]'
                        }`}
                      >
                        <span
                          className={`font-mono text-[1.18rem] font-semibold ${
                            selected ? 'text-[#165DFF]' : 'text-[#6B7280]'
                          }`}
                        >
                          {doc.number}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[1.38rem] font-medium leading-[1.25]">{doc.title}</div>
                          <div className="mt-[0.2rem] text-[1.1rem] text-[#6B7280]">
                            {doc.category}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </nav>

              {/* At-a-Glance Highlights Card */}
              <div className="border border-[#E5E6EB] bg-white p-[1.8rem]">
                <div className="text-[1.25rem] font-semibold text-[#111827]">Built-in Safety Promises</div>
                <ul className="mt-[1.1rem] space-y-[0.9rem] text-[1.25rem] text-[#454D5F]">
                  <li className="flex items-center gap-[0.8rem]">
                    <FolderLock className="h-[1.45rem] w-[1.45rem] shrink-0 text-[#165DFF]" />
                    <span>Locked to your chosen folder</span>
                  </li>
                  <li className="flex items-center gap-[0.8rem]">
                    <RotateCcw className="h-[1.45rem] w-[1.45rem] shrink-0 text-[#165DFF]" />
                    <span>Saves backups before edits</span>
                  </li>
                  <li className="flex items-center gap-[0.8rem]">
                    <SlidersHorizontal className="h-[1.45rem] w-[1.45rem] shrink-0 text-[#165DFF]" />
                    <span>Asks before sensitive actions</span>
                  </li>
                  <li className="flex items-center gap-[0.8rem]">
                    <Globe className="h-[1.45rem] w-[1.45rem] shrink-0 text-[#165DFF]" />
                    <span>Separate built-in side browser</span>
                  </li>
                  <li className="flex items-center gap-[0.8rem]">
                    <ShieldCheck className="h-[1.45rem] w-[1.45rem] shrink-0 text-[#16A34A]" />
                    <span>Zero hidden tracking or ads</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right Topic Detail Sheet */}
            <article className="flex flex-col border border-[#E5E6EB] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-[1.2rem] border-b border-[#E5E6EB] bg-[#F9FAFB] px-[3.2rem] py-[1.6rem] max-[560px]:px-[2rem]">
                <div className="flex flex-wrap items-center gap-[1rem]">
                  <span className="inline-flex items-center gap-[0.55rem] bg-[#EEF4FF] px-[1rem] py-[0.35rem] text-[1.15rem] font-medium text-[#165DFF]">
                    <Layers className="h-[1.35rem] w-[1.35rem]" aria-hidden="true" />
                    <span>{current.category}</span>
                  </span>
                  <span className="text-[1.18rem] text-[#6B7280]">{current.scope}</span>
                </div>
                <span className="font-mono text-[1.15rem] font-medium text-[#454D5F]">
                  Topic {current.number} of 05
                </span>
              </div>

              <div className="space-y-[3rem] p-[3.2rem] max-[560px]:p-[2rem]">
                <div>
                  <h2 className="text-[3rem] font-medium tracking-[-0.02em] text-[#111827]">
                    {current.title}
                  </h2>
                  <p className="mt-[1.1rem] text-[1.62rem] leading-[1.58] text-[#454D5F]">
                    {current.summary}
                  </p>
                </div>

                {/* Simple 4-Step Flow */}
                <div>
                  <div className="mb-[1rem] text-[1.12rem] font-semibold tracking-[0.06em] text-[#6B7280]">
                    HOW IT WORKS
                  </div>
                  <div className="grid grid-cols-1 gap-[1rem] sm:grid-cols-2 lg:grid-cols-4">
                    {current.steps.map((step, i) => (
                      <div
                        key={step}
                        className="flex flex-col justify-between border border-[#E5E6EB] bg-[#F9FAFB] p-[1.4rem]"
                      >
                        <span className="font-mono text-[1.1rem] font-semibold text-[#165DFF]">
                          STEP 0{i + 1}
                        </span>
                        <span className="mt-[0.65rem] text-[1.38rem] font-medium text-[#111827]">
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Clear Q&A Details */}
                <div>
                  <div className="mb-[1rem] text-[1.12rem] font-semibold tracking-[0.06em] text-[#6B7280]">
                    GOOD TO KNOW
                  </div>
                  <dl className="divide-y divide-[#E5E6EB] border-y border-[#E5E6EB]">
                    {current.details.map((item) => (
                      <div
                        key={item.label}
                        className="grid grid-cols-1 gap-[0.8rem] py-[1.4rem] sm:grid-cols-[20rem_1fr] sm:gap-[2rem]"
                      >
                        <dt className="text-[1.32rem] font-semibold text-[#111827]">
                          {item.label}
                        </dt>
                        <dd className="text-[1.42rem] leading-[1.52] text-[#454D5F]">
                          {item.answer}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Highlight Tip / Reference Card */}
                <div className="border border-[#1E293B] bg-[#0B1222] p-[2rem] text-white">
                  <div className="flex flex-wrap items-center justify-between gap-[1rem]">
                    <span className="text-[1.18rem] font-medium text-[#93C5FD]">
                      {current.tipLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyTip(current.tipCommand, current.id)}
                      className="inline-flex items-center gap-[0.55rem] rounded-full border border-white/20 bg-white/10 px-[1.1rem] py-[0.35rem] text-[1.1rem] font-medium text-white hover:bg-white/20"
                    >
                      {copiedId === current.id ? (
                        <>
                          <Check className="h-[1.2rem] w-[1.2rem] text-[#4ADE80]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-[1.2rem] w-[1.2rem]" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="mt-[1.1rem] overflow-x-auto font-mono text-[1.28rem] text-white">
                    <code>{current.tipCommand}</code>
                  </pre>
                </div>
              </div>

              <div className="mt-auto flex items-center justify-between border-t border-[#E5E6EB] bg-[#F9FAFB] px-[3.2rem] py-[1.6rem] max-[560px]:px-[2rem]">
                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() => setActiveId(GUIDE_CHAPTERS[Math.max(0, activeIndex - 1)].id)}
                  className="inline-flex items-center gap-[0.7rem] text-[1.3rem] font-medium text-[#111827] disabled:cursor-not-allowed disabled:opacity-35 hover:text-[#165DFF]"
                >
                  <ArrowLeft className="h-[1.45rem] w-[1.45rem]" aria-hidden="true" />
                  <span>Previous topic</span>
                </button>

                <button
                  type="button"
                  disabled={activeIndex >= GUIDE_CHAPTERS.length - 1}
                  onClick={() =>
                    setActiveId(GUIDE_CHAPTERS[Math.min(GUIDE_CHAPTERS.length - 1, activeIndex + 1)].id)
                  }
                  className="inline-flex items-center gap-[0.7rem] text-[1.3rem] font-medium text-[#111827] disabled:cursor-not-allowed disabled:opacity-35 hover:text-[#165DFF]"
                >
                  <span>Next topic</span>
                  <ArrowRight className="h-[1.45rem] w-[1.45rem]" aria-hidden="true" />
                </button>
              </div>
            </article>
          </div>
        </div>
      </main>
    </div>
  );
}
