import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    id: 'what-is-kryth',
    question: 'What is KRYTH and how is it built?',
    answer:
      'KRYTH is a native Windows desktop AI workspace pairing a Tauri 2 and Rust shell with a supervised Python runtime (kryth-bridge) and an embedded Microsoft Edge WebView2 browser.',
  },
  {
    id: 'control-modes',
    question: 'How do I control what KRYTH is allowed to change?',
    answer:
      'Switch between Audit & Verify, Code & Diff, Browser Agent, and Autonomous modes. Canonical resolve_path() checks fail closed on ../ traversals, UNC paths, and external NTFS junctions.',
  },
  {
    id: 'undo-rewind',
    question: 'Can I undo edits and rewind checkpoints?',
    answer:
      'Yes. Shadow-Git snapshots capture workspace state before writes, and base_sha disk checks pause mutations automatically if local edits occurred outside KRYTH.',
  },
  {
    id: 'privacy-keys',
    question: 'How are API keys stored and is telemetry collected?',
    answer:
      'Zero telemetry is collected. Provider keys stay encrypted in Windows Credential Manager and redact from bridge logs; prompts go only to your configured provider or local Ollama/LM Studio server.',
  },
  {
    id: 'smartscreen',
    question: 'Why does Windows SmartScreen prompt on v0.1.0?',
    answer:
      'v0.1.0 ships as an unsigned current-user NSIS build. Verify the SHA-256 checksum via Get-FileHash first, then choose More info and Run anyway.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-t border-[#E5E6EB] bg-white px-[4.4rem] py-[8.8rem] text-[#111827] max-[900px]:px-[2.4rem] max-[900px]:py-[6.5rem]"
    >
      <div className="mx-auto grid max-w-[136rem] grid-cols-1 gap-[4rem] min-[901px]:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="font-editorial text-[4.8rem] leading-[0.98] text-[#111827] max-[560px]:text-[3.8rem]">
            Frequently asked
            <br />
            questions
          </h2>
          <p className="mt-[1.4rem] max-w-[36rem] text-[1.55rem] leading-[1.45] text-[#454D5F]">
            Permissions, Shadow-Git checkpoints, local privacy, and Windows installer verification.
          </p>
        </div>

        <div className="divide-y divide-[#E5E6EB] border-y border-[#E5E6EB]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-[2rem] py-[2rem] text-left transition-colors hover:text-[#165DFF]"
                  >
                    <span className="text-[1.75rem] font-medium text-[#111827]">{item.question}</span>
                    <span
                      className={`flex h-[3.2rem] w-[3.2rem] shrink-0 items-center justify-center rounded-full border border-[#D0D4DC] transition-transform duration-150 ${
                        isOpen ? 'rotate-180 bg-[#165DFF] border-[#165DFF] text-white' : 'bg-[#F5F5F7] text-[#111827]'
                      }`}
                    >
                      <ChevronDown className="h-[1.5rem] w-[1.5rem]" aria-hidden="true" />
                    </span>
                  </button>
                </h3>
                <div hidden={!isOpen} className="pb-[2rem] pr-[4rem]">
                  <p className="text-[1.45rem] leading-[1.5] text-[#454D5F]">{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
