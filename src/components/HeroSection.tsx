import { Download } from 'lucide-react';
import heroStudioUrl from '../assets/hero-studio.jpg';
import { RELEASE } from '../data/releaseData';

export function HeroSection() {
  return (
    <section
      id="product"
      className="relative overflow-hidden border-b border-[rgba(17,19,24,0.08)] bg-[#F7F8FA] pt-20 sm:pt-24"
    >
      {/* Bespoke studio prism scene sitting on the right half with calm left & bottom space */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[560px] sm:h-[640px] lg:h-[700px]">
        <img
          src={heroStudioUrl}
          alt=""
          width={1920}
          height={1080}
          decoding="async"
          fetchPriority="high"
          className="h-full w-full object-cover object-[75%_38%] opacity-35 sm:opacity-55 lg:object-[72%_42%] lg:opacity-100"
        />
        {/* Seamless edge masks matching #F7F8FA studio ground */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#F7F8FA] via-[#F7F8FA]/80 to-transparent lg:via-[#F7F8FA]/40" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#F7F8FA] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#F7F8FA] via-[#F7F8FA]/80 to-transparent" />
      </div>

      <div className="hero-settle relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Text block sits cleanly on the calm open left half */}
        <div className="max-w-xl pt-4 sm:pt-6">
          <p className="font-mono text-xs text-[#5C6373]">
            <span translate="no">Windows 10 &amp; 11 (x64)</span> · <span translate="no">{RELEASE.versionTag}</span> · {RELEASE.size}
          </p>

          <h1 className="mt-4 font-display text-[38px] font-medium leading-[1.03] tracking-[-0.03em] text-[#111318] text-balance sm:text-[54px] lg:text-[64px]">
            One Windows workspace to build, browse, and verify
          </h1>

          <p className="mt-5 max-w-[34rem] text-base leading-[1.6] text-[#434957] text-pretty sm:text-[18px]">
            Ask in plain English. <span translate="no">KRYTH</span> reads your workspace, edits files with diffs, runs commands in <span translate="no">ConPTY</span>, drives an embedded <span translate="no">WebView2</span> browser, and verifies the result.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#download"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#165DFF] px-5 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#0E4FD8] active:scale-[0.98]"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Download for Windows</span>
            </a>
            <a
              href="#workbench"
              className="inline-flex h-11 items-center rounded-lg border border-[rgba(17,19,24,0.12)] bg-white/90 px-5 text-sm font-medium text-[#111318] backdrop-blur-xs transition-[background-color,border-color,transform] duration-150 hover:border-[rgba(17,19,24,0.2)] hover:bg-white active:scale-[0.98]"
            >
              Explore the workbench
            </a>
          </div>
        </div>

        {/* Real KRYTH desktop window rising cleanly from the bottom edge */}
        <div className="mt-10 sm:mt-12">
          <div className="overflow-hidden rounded-t-2xl border border-b-0 border-[rgba(17,19,24,0.1)] bg-white shadow-[0_20px_56px_-24px_rgba(17,19,24,0.18)]">
            <img
              src="/screenshots/home-workspace.png"
              alt="KRYTH desktop application on Windows 11 showing the left project sidebar and What should we build prompt composer"
              width={1920}
              height={1120}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="block w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
