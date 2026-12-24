import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    id: 'what-is-kryth',
    question: 'What is KRYTH and who is it for?',
    answer:
      'KRYTH is a desktop AI assistant built natively for Windows 10 and 11. Anyone can ask KRYTH in plain English to organize or update files in a folder, run everyday computer tasks, or browse websites in its built-in side window.',
  },
  {
    id: 'control-modes',
    question: 'How do I stop the AI from changing things I do not want changed?',
    answer:
      'KRYTH stays strictly inside the single folder you pick and lets you choose between Review Only, Ask Before Edits, Edit with Backups, or Auto Mode at any time. Personal folders elsewhere on your PC remain off-limits.',
  },
  {
    id: 'undo-rewind',
    question: 'Can I undo edits if I change my mind?',
    answer:
      'Yes. Before KRYTH touches a file, it saves an automatic restore point so you can review before-and-after changes and roll back cleanly with a single click.',
  },
  {
    id: 'privacy-keys',
    question: 'Does KRYTH spy on my work or require a paid subscription?',
    answer:
      'Never. KRYTH collects zero telemetry or usage tracking and is free to download. Bring your own OpenAI, Gemini, Claude, or NVIDIA key (saved safely inside Windows), or run completely offline using Ollama or LM Studio.',
  },
  {
    id: 'smartscreen',
    question: 'Why does Windows Defender SmartScreen pop up when installing v0.1.0?',
    answer:
      'Because v0.1.0 is an early release without a paid Microsoft signing certificate yet. After checking the safety code above if you wish, click “More info” and “Run anyway” to install cleanly for your Windows user account.',
  },
  {
    id: 'auto-updates',
    question: 'How do I update KRYTH to a newer version?',
    answer:
      'KRYTH checks GitHub Releases automatically when you open the app. Whenever a new signed release is available, it downloads quietly in the background and prompts you to restart and install with one click.',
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
          <div className="mb-[1.8rem] inline-flex h-[3.2rem] items-center rounded-full border border-[#D0D4DC] bg-[#F5F5F7] px-[1.4rem] text-[1.1rem] font-semibold tracking-[0.06em] text-[#165DFF]">
            COMMON QUESTIONS
          </div>
          <h2 className="font-editorial text-[4.8rem] leading-[0.98] text-[#111827] max-[560px]:text-[3.8rem]">
            Frequently asked
            <br />
            questions
          </h2>
          <p className="mt-[1.4rem] max-w-[36rem] text-[1.55rem] leading-[1.45] text-[#454D5F]">
            Simple answers about safety, one-click backups, automatic updates, AI accounts, and installing on Windows.
          </p>
        </div>

        <div className="divide-y divide-[#E5E6EB] border-y border-[#E5E6EB]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${item.id}`;
            return (
              <div key={item.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-[2rem] py-[2rem] text-left transition-colors hover:text-[#165DFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#165DFF]"
                  >
                    <span className="text-[1.75rem] font-medium text-[#111827] group-hover:text-[#165DFF]">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-[3.2rem] w-[3.2rem] shrink-0 items-center justify-center rounded-full border border-[#D0D4DC] transition-transform duration-150 ${
                        isOpen ? 'rotate-180 border-[#165DFF] bg-[#165DFF] text-white' : 'bg-[#F5F5F7] text-[#111827]'
                      }`}
                    >
                      <ChevronDown className="h-[1.5rem] w-[1.5rem]" aria-hidden="true" />
                    </span>
                  </button>
                </h3>
                <div id={panelId} hidden={!isOpen} className="pb-[2rem] pr-[4rem]">
                  <p className="text-[1.48rem] leading-[1.55] text-[#454D5F]">{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
