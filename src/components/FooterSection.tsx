import { ArrowUpRight, Download } from 'lucide-react';
import { KrythLogo } from './KrythLogo';
import { RELEASE } from '../data/releaseData';

export function FooterSection() {
  return (
    <footer className="bg-[#F7F8FA] px-4 py-16 text-[#434957] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="flex flex-col justify-between gap-6 border-b border-[rgba(17,19,24,0.08)] pb-12 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#111318] sm:text-4xl">
              One Windows workspace to build, browse, and verify
            </h2>
            <p className="mt-3 text-base leading-[1.6] text-[#434957]">
              Download KRYTH {RELEASE.versionTag} for 64-bit Windows 10 and 11, verify the SHA-256 checksum, and connect your preferred model.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#download"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#165DFF] px-5 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#0E4FD8] active:scale-[0.98]"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Download for Windows</span>
            </a>
            <a
              href={RELEASE.repositoryUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[rgba(17,19,24,0.1)] bg-white px-5 text-sm font-medium text-[#111318] transition-colors duration-150 hover:bg-[#EFF1F5]"
            >
              <span>View on GitHub</span>
              <ArrowUpRight className="h-4 w-4 text-[#5C6373]" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <KrythLogo className="h-5 w-5" width={20} height={20} />
            <div>
              <div translate="no" className="font-display text-sm font-semibold text-[#111318]">
                KRYTH
              </div>
              <div className="text-xs text-[#5C6373]">Native Windows AI workspace · © 2026 Navadeep Pullagura</div>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium">
            <a href="#product" className="py-1 transition-colors hover:text-[#111318]">
              Overview
            </a>
            <a href="#workbench" className="py-1 transition-colors hover:text-[#111318]">
              Workbench
            </a>
            <a href="#browser" className="py-1 transition-colors hover:text-[#111318]">
              Browser
            </a>
            <a href="#security" className="py-1 transition-colors hover:text-[#111318]">
              Control &amp; Stack
            </a>
            <a href="#download" className="py-1 transition-colors hover:text-[#111318]">
              Download
            </a>
            <a href="#faq" className="py-1 transition-colors hover:text-[#111318]">
              FAQ
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
