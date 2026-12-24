import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-kryth',
    question: 'What is KRYTH and how is it built?',
    answer:
      'KRYTH is a native Windows desktop AI workspace combining a Tauri 2 and Rust shell with a supervised Python runtime (kryth-bridge) and an embedded Microsoft Edge WebView2 browser. You ask in plain English; KRYTH inspects your project, plans changes, edits files with diffs, runs commands, and verifies results in one window.',
  },
  {
    id: 'control-modes',
    question: 'How do I control what KRYTH is allowed to change?',
    answer:
      'Choose between Manual, Audit & Verify, Code & Diff, and Autonomous modes. Even in Autonomous mode, canonical path checks block ../ traversals, UNC paths, and external NTFS junctions or symlinks outside your selected project folder.',
  },
  {
    id: 'undo-rewind',
    question: 'Can I undo edits KRYTH makes?',
    answer:
      'Yes. KRYTH records non-destructive Shadow-Git checkpoints and verifies file state before writing so unsaved changes are never overwritten. Open Memory & Checkpoints or History to inspect diffs or rewind both workspace files and conversation state.',
  },
  {
    id: 'privacy-keys',
    question: 'How are API keys stored and is telemetry collected?',
    answer:
      'KRYTH collects zero telemetry. Provider API keys are stored locally in Windows Credential Manager with ACL-hardened fallback and redacted from logs. Prompts and inspected workspace context go only to the cloud API (OpenAI, Anthropic, Gemini, NVIDIA NIM, OpenRouter, Groq, DeepSeek, Mistral) or local server (Ollama, LM Studio) you configure.',
  },
  {
    id: 'builtin-browser',
    question: 'How does the built-in browser avoid taking over my cursor?',
    answer:
      'KRYTH embeds child Edge WebView2 tabs inside the right panel and drives pages using DOM inspection and an isolated virtual pointer without hijacking your physical mouse or keyboard. You can also click Ask KRYTH to pick any page element and attach it directly to a prompt.',
  },
  {
    id: 'smartscreen-startup',
    question: 'Why does Windows SmartScreen prompt on v0.1.0, and how long is startup?',
    answer:
      'The v0.1.0 NSIS installer is an unsigned local release build, so Windows SmartScreen may ask for confirmation on first run—verify the SHA-256 checksum first, then click More info and Run anyway. On launch, the single-file Python sidecar takes roughly 5–6 seconds to unpack and verify before Connected appears.',
  },
  {
    id: 'os-support',
    question: 'Which operating systems are supported?',
    answer:
      'KRYTH v0.1.0 ships for 64-bit Windows 10 and Windows 11 (x64) with Microsoft Edge WebView2. macOS and Linux installers are not included in this release.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-b border-[rgba(17,19,24,0.08)] bg-white px-4 py-20 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <p className="text-xs font-medium text-[#5C6373]">Questions and answers</p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.025em] text-[#111318] sm:text-4xl">
              Frequently asked questions
            </h2>
            <p className="mt-3 text-base leading-[1.6] text-[#434957]">
              Practical details on permissions, Shadow-Git rewind, local privacy, and installing KRYTH on Windows.
            </p>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="divide-y divide-[rgba(17,19,24,0.08)] border-y border-[rgba(17,19,24,0.08)]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              const btnId = `faq-trigger-${item.id}`;
              const panelId = `faq-panel-${item.id}`;
              return (
                <div key={item.id}>
                  <h3>
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left transition-colors duration-150 hover:text-[#124ED8]"
                    >
                      <span className="font-display text-base font-medium text-[#111318] sm:text-lg">
                        {item.question}
                      </span>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-[transform,background-color,border-color,color] duration-150 ${
                          isOpen
                            ? 'rotate-180 border-[#C7D8FF] bg-[#EEF3FF] text-[#124ED8]'
                            : 'border-[rgba(17,19,24,0.1)] bg-[#F7F8FA] text-[#5C6373]'
                        }`}
                      >
                        <ChevronDown className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    hidden={!isOpen}
                    className="pb-5 pr-12"
                  >
                    <p className="text-sm leading-relaxed text-[#434957] sm:text-base">{item.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
