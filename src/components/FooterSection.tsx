import { ArrowUpRight, Download } from 'lucide-react';
import { KrythLogo } from './KrythLogo';
import { RELEASE } from '../data/releaseData';

export function FooterSection() {
  return (
    <footer className="relative overflow-hidden bg-[#F4F6FA] px-6 pt-24 pb-16 text-[#464F60] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl space-y-16">
        <div className="flex flex-col items-center space-y-6 text-center">
          <KrythLogo className="h-7 w-7" width={28} height={28} />
          <h2 className="max-w-2xl font-display text-3xl font-medium tracking-[-0.03em] text-[#0D1118] text-balance sm:text-5xl">
            Ready on your desktop in minutes
          </h2>
          <p className="max-w-xl text-base leading-[1.6] text-[#464F60]">
            Download KRYTH {RELEASE.versionTag} for Windows 10 and 11, verify the SHA-256 checksum, and connect your preferred model key or local endpoint.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#download"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#165DFF] px-7 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_12px_28px_-10px_rgba(22,93,255,0.5)] transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[#0E4FD8] active:scale-[0.98]"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Download for Windows</span>
            </a>
            <a
              href={RELEASE.repositoryUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[rgba(13,17,24,0.1)] bg-white px-7 text-sm font-medium text-[#0D1118] transition-colors duration-150 hover:bg-[#EBEFF6]"
            >
              <span>View on GitHub</span>
              <ArrowUpRight className="h-4 w-4 text-[#5D677A]" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-6 border-t border-[rgba(13,17,24,0.08)] pt-8 sm:flex-row">
          <div className="text-xs text-[#5D677A]">
            <span translate="no" className="font-medium text-[#0D1118]">KRYTH</span> · Native Windows AI workspace · © 2026 Navadeep Pullagura
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium">
            <a href="#product" className="py-1 transition-colors hover:text-[#0D1118]">
              Overview
            </a>
            <a href="#workbench" className="py-1 transition-colors hover:text-[#0D1118]">
              Workspace
            </a>
            <a href="#browser" className="py-1 transition-colors hover:text-[#0D1118]">
              Browser
            </a>
            <a href="#security" className="py-1 transition-colors hover:text-[#0D1118]">
              Architecture
            </a>
            <a href="#download" className="py-1 transition-colors hover:text-[#0D1118]">
              Download
            </a>
            <a href="#faq" className="py-1 transition-colors hover:text-[#0D1118]">
              FAQ
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
