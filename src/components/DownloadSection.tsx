import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  CircleAlert,
  Copy,
  Download,
  HardDriveDownload,
  ShieldCheck,
} from 'lucide-react';
import { INSTALL_STEPS, RELEASE, RELEASE_HIGHLIGHTS, SYSTEM_REQUIREMENTS } from '../data/releaseData';
import { SectionHeading } from './SectionHeading';
import { SpatialCard3D } from './SpatialCard3D';

function WindowsMark({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M3 5.6 10.4 4.5v6.9H3V5.6Zm8.3-1.2L21 3v8.4h-9.7V4.4ZM3 12.4h7.4v6.9L3 18.4v-6Zm8.3 0H21V21l-9.7-1.3v-7.3Z" />
    </svg>
  );
}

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
      className="border-b border-[rgba(15,19,26,0.08)] bg-[#F5F6FA] px-6 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-36"
    >
      <div className="mx-auto max-w-7xl space-y-14">
        <SectionHeading
          label="Windows release"
          title="Download KRYTH for Windows"
          description="Install on 64-bit Windows 10 or Windows 11 without admin rights, verify the SHA-256 hash, and connect your model key or local server."
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Primary Windows Installer 3D Tactile Card */}
          <div className="lg:col-span-7">
            <SpatialCard3D maxTiltDeg={2.5} className="studio-window overflow-hidden rounded-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(15,19,26,0.08)] bg-[#FAFBFD] px-6 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(15,19,26,0.08)] bg-white text-[#0F131A]">
                    <WindowsMark className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="font-display text-base font-medium text-[#0F131A]">{RELEASE.product}</div>
                    <div className="text-xs text-[#5C6678]">Released {RELEASE.releaseDate}</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#BDE7CA] bg-[#F0FDF4] px-2.5 py-1 text-xs font-medium text-[#15803D]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                  <span translate="no">{RELEASE.versionTag}</span>
                </span>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                <div>
                  <div translate="no" className="font-mono text-xl font-medium text-[#0F131A] sm:text-2xl">
                    {RELEASE.installer}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#475061]">
                    NSIS current-user setup for 64-bit Windows 10 and 11 with Microsoft Edge WebView2.
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Version', value: RELEASE.versionTag },
                    { label: 'Architecture', value: 'x64' },
                    { label: 'Package', value: '.exe (NSIS)' },
                    { label: 'Size', value: RELEASE.size },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-[rgba(15,19,26,0.08)] bg-[#F5F6FA] px-3.5 py-3">
                      <dt className="text-xs text-[#5C6678]">{item.label}</dt>
                      <dd translate="no" className="mt-1 font-mono text-sm font-medium tabular-nums text-[#0F131A]">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="space-y-3">
                  <a
                    href={RELEASE.installerUrl}
                    download={RELEASE.installer}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#165DFF] px-6 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_28px_-10px_rgba(22,93,255,0.5)] transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[#0E4FD8] active:scale-[0.98] sm:w-auto"
                  >
                    <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Download for Windows (x64)</span>
                  </a>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#5C6678]">
                    <span className="inline-flex items-center gap-1.5">
                      <HardDriveDownload className="h-4 w-4 text-[#475061]" strokeWidth={1.75} aria-hidden="true" />
                      <span translate="no" className="font-mono text-[#475061]">{RELEASE.installer}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-[#475061]" strokeWidth={1.75} aria-hidden="true" />
                      <span>No admin rights needed</span>
                    </span>
                  </div>
                </div>

                {/* SHA-256 Checksum & PowerShell Verification */}
                <div className="space-y-3 rounded-xl border border-[rgba(15,19,26,0.08)] bg-[#F5F6FA] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#5C6678]">SHA-256 checksum</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={copyChecksum}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-[rgba(15,19,26,0.1)] bg-white px-2.5 py-1 text-xs font-medium text-[#0F131A] transition-colors hover:bg-[#ECEFF4]"
                      >
                        {copyStatus === 'copied' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#15803D]" strokeWidth={1.75} aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>Copy hash</span>
                          </>
                        )}
                      </button>
                      <a
                        href={RELEASE.checksumFileUrl}
                        download="SHA256SUMS.txt"
                        className="inline-flex min-h-8 items-center gap-1 px-2 text-xs font-medium text-[#124ED8] hover:underline"
                      >
                        <span translate="no">SHA256SUMS.txt</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                  <code translate="no" className="block break-all font-mono text-xs leading-relaxed text-[#0F131A]">
                    {RELEASE.sha256}
                  </code>
                  <div translate="no" className="border-t border-[rgba(15,19,26,0.08)] pt-2.5 font-mono text-xs text-[#475061]">
                    Get-FileHash .\{RELEASE.installer} -Algorithm SHA256
                  </div>
                  <div aria-live="polite" className="text-xs text-[#5C6678]">
                    {copyStatus === 'copied' && 'SHA-256 checksum copied to clipboard.'}
                    {copyStatus === 'error' && 'Clipboard access was blocked. Select and copy the hash manually.'}
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-[#F5D69B] bg-[#FFFBEB] px-4 py-3 text-xs leading-relaxed text-[#9A4D09]">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <p>{RELEASE.signing}</p>
                </div>
              </div>
            </SpatialCard3D>
          </div>

          {/* Right Column: Checklist, Requirements & Release Highlights */}
          <div className="space-y-8 lg:col-span-5">
            <div>
              <h3 className="font-display text-lg font-medium text-[#0F131A]">First launch checklist</h3>
              <ol className="mt-4 divide-y divide-[rgba(15,19,26,0.08)] border-y border-[rgba(15,19,26,0.08)]">
                {INSTALL_STEPS.map((step, idx) => (
                  <li key={step.title} className="flex gap-3.5 py-4">
                    <span className="font-mono text-xs font-medium tabular-nums text-[#124ED8]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="text-sm font-medium text-[#0F131A]">{step.title}</div>
                      <p className="mt-1 text-xs leading-relaxed text-[#475061]">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="font-display text-lg font-medium text-[#0F131A]">System requirements</h3>
              <dl className="mt-3 divide-y divide-[rgba(15,19,26,0.08)] border-y border-[rgba(15,19,26,0.08)]">
                {SYSTEM_REQUIREMENTS.map((item) => (
                  <div key={item.label} className="flex items-start justify-between gap-4 py-3 text-xs">
                    <dt className="text-[#5C6678]">{item.label}</dt>
                    <dd className="text-right font-medium text-[#0F131A]">{item.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-[#5C6678]">
                Supports OpenAI, Anthropic, Google Gemini, NVIDIA NIM, OpenRouter, Groq, DeepSeek, Mistral, plus local Ollama and LM Studio servers.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#124ED8]">
                <a
                  href={RELEASE.releaseNotesUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>Release notes</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </a>
                <a
                  href={`${RELEASE.repositoryUrl}/blob/main/docs/getting-started/troubleshooting.md`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>Troubleshooting</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </a>
                <a
                  href={RELEASE.issuesUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>GitHub issues</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="border-t border-[rgba(15,19,26,0.08)] pt-6">
              <h3 className="font-mono text-xs font-medium text-[#5C6678]">Included in {RELEASE.versionTag}</h3>
              <ul className="mt-3 space-y-2.5">
                {RELEASE_HIGHLIGHTS.slice(0, 4).map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#475061]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" strokeWidth={1.75} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
