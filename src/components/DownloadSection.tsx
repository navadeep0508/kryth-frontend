import { useState } from 'react';
import { ArrowUpRight, Check, CircleAlert, Copy, Download, ShieldCheck } from 'lucide-react';
import { INSTALL_STEPS, RELEASE, SYSTEM_REQUIREMENTS } from '../data/releaseData';

export function DownloadSection() {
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
      className="border-t border-[#E5E6EB] bg-[#F7F8FA] px-[4.4rem] py-[8.8rem] text-[#0B0B0F] max-[900px]:px-[2.4rem] max-[900px]:py-[6.5rem]"
    >
      <div className="mx-auto max-w-[136rem] space-y-[4.4rem]">
        <div className="flex flex-col justify-between gap-[2.4rem] min-[901px]:flex-row min-[901px]:items-end">
          <div>
            <div className="inline-flex h-[3.2rem] items-center rounded-full border border-[#D4D6DC] bg-white px-[1.4rem] text-[1.1rem] font-semibold tracking-[0.06em] text-[#0B0B0F]">
              WINDOWS RELEASE · {RELEASE.versionTag.toUpperCase()}
            </div>
            <h2 className="font-editorial mt-[2rem] text-[5.2rem] leading-[0.98] text-[#0B0B0F] max-[560px]:text-[4rem]">
              Download KRYTH for Windows
            </h2>
          </div>
          <p className="max-w-[44rem] text-[1.7rem] leading-[1.45] text-[#4B5563]">
            Current-user x64 installer with Microsoft Edge WebView2 and offline SHA-256 verification.
          </p>
        </div>

        {/* Square-cornered Release Container matching design system */}
        <div className="grid grid-cols-1 gap-[2.1rem] min-[901px]:grid-cols-[1.35fr_1fr]">
          <div className="flex flex-col justify-between gap-[2.4rem] bg-[#12319E] p-[3.6rem] text-white">
            <div className="flex flex-wrap items-center justify-between gap-[1.2rem]">
              <div>
                <div translate="no" className="font-mono text-[2.2rem] font-medium text-white">
                  {RELEASE.installer}
                </div>
                <div className="mt-[0.5rem] text-[1.35rem] text-white/75">
                  {RELEASE.size} · {RELEASE.installMode}
                </div>
              </div>
              <span className="inline-flex items-center gap-[0.6rem] rounded-full bg-white/15 px-[1.2rem] py-[0.45rem] font-mono text-[1.15rem] text-white">
                <span className="h-[0.7rem] w-[0.7rem] rounded-full bg-[#4ADE80]" aria-hidden="true" />
                <span>{RELEASE.versionTag}</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-[1.4rem]">
              <a
                href={RELEASE.installerUrl}
                download={RELEASE.installer}
                className="inline-flex h-[4.4rem] items-center gap-[0.8rem] rounded-full bg-white px-[2.4rem] text-[1.35rem] font-medium text-[#0B0B0F] transition-colors hover:bg-white/90"
              >
                <Download className="h-[1.5rem] w-[1.5rem]" strokeWidth={1.75} aria-hidden="true" />
                <span>Download Installer (.exe)</span>
              </a>
              <a
                href={RELEASE.checksumFileUrl}
                download="SHA256SUMS.txt"
                className="inline-flex h-[4.4rem] items-center gap-[0.6rem] rounded-full border border-white/30 px-[2rem] text-[1.25rem] font-medium text-white transition-colors hover:bg-white/10"
              >
                <span translate="no">SHA256SUMS.txt</span>
                <ArrowUpRight className="h-[1.4rem] w-[1.4rem]" aria-hidden="true" />
              </a>
            </div>

            {/* SHA-256 Box */}
            <div className="space-y-[1rem] border border-white/20 bg-black/25 p-[1.8rem]">
              <div className="flex flex-wrap items-center justify-between gap-[1rem]">
                <span className="inline-flex items-center gap-[0.6rem] text-[1.15rem] font-medium text-white/80">
                  <ShieldCheck className="h-[1.4rem] w-[1.4rem]" aria-hidden="true" />
                  <span>SHA-256 Checksum</span>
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
                      <span>Copy hash</span>
                    </>
                  )}
                </button>
              </div>
              <code translate="no" className="block break-all font-mono text-[1.25rem] text-white">
                {RELEASE.sha256}
              </code>
              <div translate="no" className="font-mono text-[1.15rem] text-white/70">
                Get-FileHash .\{RELEASE.installer} -Algorithm SHA256
              </div>
              <div aria-live="polite" className="text-[1.15rem] text-[#86EFAC]">
                {copyStatus === 'copied' && 'SHA-256 checksum copied to clipboard.'}
                {copyStatus === 'error' && 'Clipboard access blocked. Copy manually.'}
              </div>
            </div>

            <div className="flex items-start gap-[0.9rem] border border-white/20 bg-white/10 px-[1.4rem] py-[1.1rem] text-[1.2rem] text-white/90">
              <CircleAlert className="mt-[0.2rem] h-[1.5rem] w-[1.5rem] shrink-0" aria-hidden="true" />
              <p>{RELEASE.signing}</p>
            </div>
          </div>

          {/* Right Square Steps & Requirements Ledger */}
          <div className="flex flex-col justify-between gap-[2.8rem] border border-[#E5E6EB] bg-white p-[3.2rem]">
            <div>
              <h3 className="text-[1.8rem] font-medium text-[#0B0B0F]">First launch steps</h3>
              <ol className="mt-[1.6rem] divide-y divide-[#E5E6EB] border-y border-[#E5E6EB]">
                {INSTALL_STEPS.map((step, i) => (
                  <li key={step.title} className="flex gap-[1.4rem] py-[1.2rem]">
                    <span className="font-mono text-[1.25rem] font-semibold text-[#1B48E8]">
                      0{i + 1}
                    </span>
                    <div>
                      <div className="text-[1.35rem] font-medium text-[#0B0B0F]">{step.title}</div>
                      <p className="mt-[0.3rem] text-[1.22rem] leading-[1.4] text-[#4B5563]">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="text-[1.6rem] font-medium text-[#0B0B0F]">System requirements</h3>
              <dl className="mt-[1rem] divide-y divide-[#E5E6EB] border-y border-[#E5E6EB]">
                {SYSTEM_REQUIREMENTS.map((req) => (
                  <div key={req.label} className="flex items-center justify-between gap-[1rem] py-[0.8rem] text-[1.2rem]">
                    <dt className="text-[#6B7280]">{req.label}</dt>
                    <dd className="text-right font-medium text-[#0B0B0F]">{req.value}</dd>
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
