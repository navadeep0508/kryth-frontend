import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CircleAlert,
  Copy,
  Download,
  HardDriveDownload,
  ShieldCheck,
} from 'lucide-react';
import { INSTALL_STEPS, RELEASE, SYSTEM_REQUIREMENTS } from '../data/releaseData';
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
      className="border-b border-[rgba(13,17,24,0.08)] bg-[#F4F6FA] px-6 py-28 sm:px-8 sm:py-36 lg:px-12 lg:py-40"
    >
      <div className="mx-auto max-w-6xl space-y-16">
        <SectionHeading
          align="center"
          label="Windows release"
          title="Download KRYTH for Windows"
          description="Install on 64-bit Windows 10 or Windows 11 without admin rights, verify the SHA-256 checksum, and connect your model key or local server."
        />

        {/* Monumental Centered Obsidian Studio Release Vault */}
        <SpatialCard3D
          maxTiltDeg={2}
          className="overflow-hidden rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[#0D1118] text-white shadow-[0_40px_100px_-30px_rgba(13,17,24,0.45)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-10">
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-white/6 text-white">
                <WindowsMark className="h-5 w-5" />
              </span>
              <div>
                <div className="font-display text-base font-medium text-white">{RELEASE.product}</div>
                <div className="text-xs text-[#9BA3B4]">Released {RELEASE.releaseDate}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#15803D]/50 bg-[#15803D]/20 px-3 py-1 font-mono text-xs font-medium text-[#86EFAC]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" aria-hidden="true" />
                <span translate="no">{RELEASE.versionTag}</span>
              </span>
              <span translate="no" className="font-mono text-xs text-[#9BA3B4]">
                {RELEASE.size} · x64 NSIS
              </span>
            </div>
          </div>

          <div className="space-y-8 p-6 sm:p-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="space-y-2">
                <div translate="no" className="font-mono text-xl font-medium tracking-[-0.01em] text-white sm:text-2xl">
                  {RELEASE.installer}
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#9BA3B4]">
                  <span className="inline-flex items-center gap-1.5">
                    <HardDriveDownload className="h-4 w-4 text-[#CBD5E1]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Windows 10 &amp; 11 (64-bit)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#CBD5E1]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Current-user install · No admin required</span>
                  </span>
                </div>
              </div>

              <a
                href={RELEASE.installerUrl}
                download={RELEASE.installer}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 rounded-full bg-[#165DFF] px-8 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_14px_32px_-8px_rgba(22,93,255,0.65)] transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[#2369FF] active:scale-[0.98]"
              >
                <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Download for Windows</span>
              </a>
            </div>

            {/* Brushed Dark Terminal SHA-256 Verification Console */}
            <div className="space-y-3 rounded-2xl border border-white/10 bg-[#151B26] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#9BA3B4]">SHA-256 verification</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={copyChecksum}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/14 bg-white/8 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-white/14"
                  >
                    {copyStatus === 'copied' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#4ADE80]" strokeWidth={1.75} aria-hidden="true" />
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
                    className="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-[#93C5FD] hover:underline"
                  >
                    <span translate="no">SHA256SUMS.txt</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <code translate="no" className="block break-all font-mono text-xs leading-relaxed text-white sm:text-sm">
                {RELEASE.sha256}
              </code>

              <div translate="no" className="border-t border-white/10 pt-3 font-mono text-xs text-[#9BA3B4]">
                PS&gt; Get-FileHash .\{RELEASE.installer} -Algorithm SHA256
              </div>

              <div aria-live="polite" className="text-xs text-[#86EFAC]">
                {copyStatus === 'copied' && 'SHA-256 checksum copied to clipboard.'}
                {copyStatus === 'error' && 'Clipboard access was blocked. Select and copy the hash manually.'}
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-[#F5D69B]/25 bg-[#F5D69B]/10 px-4 py-3 text-xs leading-relaxed text-[#FDE68A]">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <p>{RELEASE.signing}</p>
            </div>
          </div>
        </SpatialCard3D>

        {/* Horizontal 4-Step Launch Timeline Strip */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(13,17,24,0.08)] pb-4">
            <h3 className="font-display text-lg font-medium text-[#0D1118]">First launch sequence</h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#124ED8]">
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

          <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {INSTALL_STEPS.map((step, idx) => (
              <li
                key={step.title}
                className="rounded-2xl border border-[rgba(13,17,24,0.08)] bg-white p-5"
              >
                <div className="font-mono text-xs font-medium tabular-nums text-[#124ED8]">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div className="mt-2.5 text-sm font-medium text-[#0D1118]">{step.title}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#464F60]">{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Clean Horizontal Requirements Ledger */}
        <dl className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-[rgba(13,17,24,0.08)] pt-8 sm:grid-cols-3 lg:grid-cols-6">
          {SYSTEM_REQUIREMENTS.map((item) => (
            <div key={item.label}>
              <dt className="font-mono text-[11px] text-[#5D677A]">{item.label}</dt>
              <dd className="mt-1 text-xs font-medium text-[#0D1118]">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
