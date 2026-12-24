import { ArrowUpRight, Download } from 'lucide-react';
import { KrythLogo } from './KrythLogo';
import { RELEASE } from '../data/releaseData';

export function FooterSection() {
  return (
    <footer className="bg-[#F5F6FA] px-6 py-20 text-[#475061] sm:px-8 sm:py-24 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-14">
        <div className="flex flex-col justify-between gap-8 border-b border-[rgba(15,19,26,0.08)] pb-14 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#0F131A] sm:text-4xl">
              One Windows workspace to build, browse, and verify
            </h2>
            <p className="mt-4 text-base leading-[1.65] text-[#475061]">
              Download KRYTH {RELEASE.versionTag} for 64-bit Windows 10 and 11, verify the SHA-256 checksum, and connect your preferred model.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href="#download"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#165DFF] px-6 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_24px_-8px_rgba(22,93,255,0.45)] transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[#0E4FD8] active:scale-[0.98]"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Download for Windows</span>
            </a>
            <a
              href={RELEASE.repositoryUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[rgba(15,19,26,0.1)] bg-white px-6 text-sm font-medium text-[#0F131A] transition-colors duration-150 hover:bg-[#ECEFF4]"
            >
              <span>View on GitHub</span>
              <ArrowUpRight className="h-4 w-4 text-[#5C6678]" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <KrythLogo className="h-5 w-5" width={20} height={20} />
            <div>
              <div translate="no" className="font-display text-sm font-semibold text-[#0F131A]">
                KRYTH
              </div>
              <div className="text-xs text-[#5C6678]">Native Windows AI workspace · © 2026 Navadeep Pullagura</div>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium">
            <a href="#product" className="py-1 transition-colors hover:text-[#0F131A]">
              Overview
            </a>
            <a href="#workbench" className="py-1 transition-colors hover:text-[#0F131A]">
              Workbench
            </a>
            <a href="#browser" className="py-1 transition-colors hover:text-[#0F131A]">
              Browser
            </a>
            <a href="#security" className="py-1 transition-colors hover:text-[#0F131A]">
              Control &amp; Stack
            </a>
            <a href="#download" className="py-1 transition-colors hover:text-[#0F131A]">
              Download
            </a>
            <a href="#faq" className="py-1 transition-colors hover:text-[#0F131A]">
              FAQ
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
