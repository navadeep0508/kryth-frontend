import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, CircleAlert, Copy, Download, RefreshCw, ShieldCheck } from 'lucide-react';
import { RELEASE, SYSTEM_REQUIREMENTS } from '../data/releaseData';

const USER_START_STEPS = [
  {
    title: 'Download the Windows app',
    detail: 'Grab KRYTH-Setup-v0.1.0-x64.exe below. No admin rights or special tools needed.',
  },
  {
    title: 'Open the installer',
    detail: 'Double-click the downloaded file. If Windows Defender asks, click “More info” then “Run anyway”.',
  },
  {
    title: 'Wait for the green Ready light',
    detail: 'Open KRYTH from your Start Menu. After ~5 seconds, the bottom-left light turns green.',
  },
  {
    title: 'Connect your AI and pick a folder',
    detail: 'Add your OpenAI, Gemini, Claude, NVIDIA, or local Ollama model in Settings, pick a folder, and ask away.',
  },
] as const;

interface DownloadSectionProps {
  onOpenDocs: () => void;
}

export function DownloadSection({ onOpenDocs }: DownloadSectionProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const copyChecksum = async () => {
    try {
      await navigator.clipboard.writeText(RELEASE.sha256);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2400);
    } catch {
      setCopyStatus('error');
      window.setTimeout(() => setCopyStatus('idle'), 3200);
    }
  };

  return (
    <section
      id="download"
      className="border-t border-[#E5E6EB] bg-[#F5F5F7] px-[4.4rem] py-[8.8rem] text-[#111827] max-[900px]:px-[2.4rem] max-[900px]:py-[6.5rem]"
    >
      <div className="mx-auto max-w-[136rem] space-y-[4.4rem]">
        <div className="flex flex-col justify-between gap-[2.4rem] min-[901px]:flex-row min-[901px]:items-end">
          <div>
            <div className="inline-flex h-[3.2rem] items-center rounded-full border border-[#D0D4DC] bg-white px-[1.4rem] text-[1.1rem] font-semibold tracking-[0.06em] text-[#165DFF]">
              WINDOWS DOWNLOAD · {RELEASE.versionTag.toUpperCase()}
            </div>
            <h2 className="font-editorial mt-[2rem] text-[5.2rem] leading-[0.98] text-[#111827] max-[560px]:text-[4rem]">
              Download KRYTH for Windows
            </h2>
          </div>
          <div className="max-w-[46rem] space-y-[1rem]">
            <p className="text-[1.7rem] leading-[1.45] text-[#454D5F]">
              Works on Windows 10 &amp; 11 with a single simple installer and optional safety verification.
            </p>
            <button
              type="button"
              onClick={onOpenDocs}
              className="inline-flex items-center gap-[0.55rem] text-[1.32rem] font-medium text-[#165DFF] hover:underline"
            >
              <span>Read step-by-step User Guide</span>
              <ArrowRight className="h-[1.35rem] w-[1.35rem]" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-[2.1rem] min-[901px]:grid-cols-[1.35fr_1fr]">
          {/* Left Cobalt Release Panel */}
          <div
            style={{
              background: 'linear-gradient(160deg, #165DFF 0%, #0E3296 100%)',
            }}
            className="flex min-w-0 flex-col justify-between gap-[2.4rem] p-[3.6rem] text-white max-[560px]:p-[2.4rem]"
          >
            <div className="flex flex-wrap items-start justify-between gap-[1.2rem]">
              <div className="min-w-0">
                <div translate="no" className="break-all font-mono text-[2.1rem] font-medium text-white max-[560px]:text-[1.7rem]">
                  {RELEASE.installer}
                </div>
                <div className="mt-[0.5rem] text-[1.35rem] text-white/85">
                  {RELEASE.size} · Installs for your account (no admin password needed)
                </div>
              </div>
              <div className="flex flex-col items-end gap-[0.6rem]">
                <span className="inline-flex items-center gap-[0.6rem] rounded-full border border-white/25 bg-white/12 px-[1.2rem] py-[0.45rem] font-mono text-[1.15rem] text-white">
                  <span className="h-[0.7rem] w-[0.7rem] rounded-full bg-[#4ADE80]" aria-hidden="true" />
                  <span>{RELEASE.versionTag}</span>
                </span>
                <span className="inline-flex items-center gap-[0.45rem] text-[1.12rem] text-white/85">
                  <RefreshCw className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                  <span>Updates automatically via GitHub Releases</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-[1.4rem]">
              <a
                href={RELEASE.installerUrl}
                download={RELEASE.installer}
                className="inline-flex h-[4.4rem] items-center gap-[0.8rem] rounded-full bg-white px-[2.4rem] text-[1.35rem] font-medium text-[#111827] shadow-sm transition-colors hover:bg-white/92"
              >
                <Download className="h-[1.5rem] w-[1.5rem]" strokeWidth={1.75} aria-hidden="true" />
                <span>Download Windows App (.exe)</span>
              </a>
              <a
                href={RELEASE.checksumFileUrl}
                download="SHA256SUMS.txt"
                className="inline-flex h-[4.4rem] items-center gap-[0.6rem] rounded-full border border-white/40 bg-transparent px-[2rem] text-[1.25rem] font-medium text-white transition-colors hover:bg-white/12"
              >
                <span>Safety File (SHA256SUMS.txt)</span>
                <ArrowUpRight className="h-[1.4rem] w-[1.4rem]" aria-hidden="true" />
              </a>
            </div>

            <div className="min-w-0 space-y-[1rem] overflow-hidden border border-white/22 bg-[#0B1222]/90 p-[1.8rem]">
              <div className="flex flex-wrap items-center justify-between gap-[1rem]">
                <span className="inline-flex items-center gap-[0.6rem] text-[1.15rem] font-medium text-[#93C5FD]">
                  <ShieldCheck className="h-[1.4rem] w-[1.4rem]" aria-hidden="true" />
                  <span>Optional File Safety Check (SHA-256)</span>
                </span>
                <button
                  type="button"
                  onClick={copyChecksum}
                  className="inline-flex items-center gap-[0.55rem] rounded-full border border-white/25 bg-white/10 px-[1.2rem] py-[0.4rem] text-[1.15rem] font-medium text-white hover:bg-white/20"
                >
                  {copyStatus === 'copied' ? (
                    <>
                      <Check className="h-[1.25rem] w-[1.25rem] text-[#4ADE80]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-[1.25rem] w-[1.25rem]" aria-hidden="true" />
                      <span>Copy code</span>
                    </>
                  )}
                </button>
              </div>
              <div className="overflow-x-auto">
                <code translate="no" className="block break-all font-mono text-[1.2rem] text-white">
                  {RELEASE.sha256}
                </code>
              </div>
              <div translate="no" className="overflow-x-auto whitespace-nowrap font-mono text-[1.15rem] text-[#94A3B8]">
                Get-FileHash .\{RELEASE.installer} -Algorithm SHA256
              </div>
              <div aria-live="polite" className="text-[1.15rem] text-[#86EFAC]">
                {copyStatus === 'copied' && 'Safety code copied to clipboard.'}
                {copyStatus === 'error' && 'Clipboard blocked. Copy manually.'}
              </div>
            </div>

            <div className="flex items-start gap-[0.9rem] border border-white/25 bg-white/10 px-[1.4rem] py-[1.1rem] text-[1.22rem] text-white/95">
              <CircleAlert className="mt-[0.2rem] h-[1.5rem] w-[1.5rem] shrink-0" aria-hidden="true" />
              <p>
                First-launch tip: Since v0.1.0 is a fresh community build, Windows SmartScreen may ask you to confirm opening it. Choose “More info” then “Run anyway”.
              </p>
            </div>
          </div>

          {/* Right Quick Setup Card */}
          <div className="flex flex-col justify-between gap-[2.8rem] border border-[#E5E6EB] bg-white p-[3.2rem] max-[560px]:p-[2.4rem]">
            <div>
              <h3 className="text-[1.8rem] font-medium text-[#111827]">Quick 4-step setup</h3>
              <ol className="mt-[1.6rem] divide-y divide-[#E5E6EB] border-y border-[#E5E6EB]">
                {USER_START_STEPS.map((step, i) => (
                  <li key={step.title} className="flex gap-[1.4rem] py-[1.2rem]">
                    <span className="font-mono text-[1.25rem] font-semibold text-[#165DFF]">
                      0{i + 1}
                    </span>
                    <div>
                      <div className="text-[1.38rem] font-medium text-[#111827]">{step.title}</div>
                      <p className="mt-[0.3rem] text-[1.25rem] leading-[1.45] text-[#454D5F]">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="text-[1.6rem] font-medium text-[#111827]">What you need</h3>
              <dl className="mt-[1rem] divide-y divide-[#E5E6EB] border-y border-[#E5E6EB]">
                {SYSTEM_REQUIREMENTS.slice(0, 5).map((req) => (
                  <div key={req.label} className="flex items-baseline justify-between gap-[1.6rem] py-[0.9rem] text-[1.25rem]">
                    <dt className="shrink-0 text-[#454D5F]">{req.label}</dt>
                    <dd className="text-right font-medium text-[#111827]">{req.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
