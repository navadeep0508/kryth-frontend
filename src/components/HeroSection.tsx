import { useState } from 'react';
import { ArrowDown, Download } from 'lucide-react';
import { OPTICAL_FACETS, type OpticalFacetId } from '../data/opticalFacetsData';
import { RELEASE } from '../data/releaseData';
import { KrythOpticalStage } from './KrythOpticalStage';

export function HeroSection() {
  const [activeFacet, setActiveFacet] = useState<OpticalFacetId>('workspace');
  const currentFacet = OPTICAL_FACETS.find((f) => f.id === activeFacet) ?? OPTICAL_FACETS[0];

  return (
    <section
      id="product"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden border-b border-[rgba(15,19,26,0.08)] bg-[#F5F6FA] pt-24 pb-10 sm:pt-28 lg:pt-28 lg:pb-14"
    >
      <div className="hero-settle relative mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-10 px-6 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12">
        {/* Left Spatial Typography Column — generous breathing room, light daylight editorial rhythm */}
        <div className="flex flex-col justify-center lg:col-span-6 lg:py-8">
          <p className="font-mono text-xs text-[#5C6678]">
            <span translate="no">Windows 10 &amp; 11 (x64)</span> · <span translate="no">{RELEASE.versionTag}</span> · {RELEASE.size}
          </p>

          <h1 className="mt-5 font-display text-[40px] font-medium leading-[1.01] tracking-[-0.035em] text-[#0F131A] text-balance sm:text-[56px] lg:text-[68px]">
            One Windows workspace to build, browse, and verify
          </h1>

          <p className="mt-6 max-w-[33rem] text-base leading-[1.65] text-[#475061] text-pretty sm:text-[18px]">
            Ask in plain English. <span translate="no">KRYTH</span> inspects your repository, stages diffs, runs checks in <span translate="no">ConPTY</span>, drives an embedded <span translate="no">WebView2</span> browser, and verifies every change locally.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <a
              href="#download"
              className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[#165DFF] px-6 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_28px_-10px_rgba(22,93,255,0.5)] transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[#0E4FD8] active:scale-[0.98]"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Download for Windows</span>
            </a>
            <a
              href="#workbench"
              className="inline-flex h-12 items-center rounded-xl border border-[rgba(15,19,26,0.1)] bg-white px-6 text-sm font-medium text-[#0F131A] shadow-[0_1px_2px_rgba(15,19,26,0.04)] transition-[background-color,border-color,transform] duration-150 hover:-translate-y-px hover:border-[rgba(15,19,26,0.2)] active:scale-[0.98]"
            >
              Explore the space
            </a>
          </div>

          {/* Live active 3D subsystem focal telemetry */}
          <div
            aria-live="polite"
            className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[rgba(15,19,26,0.08)] pt-6 text-xs text-[#475061]"
          >
            <span className="inline-flex items-center gap-2 font-medium text-[#0F131A]">
              <span className="h-2 w-2 rounded-full bg-[#15803D]" aria-hidden="true" />
              <span>{currentFacet.label}</span>
            </span>
            <span translate="no" className="font-mono text-[#5C6678]">
              {currentFacet.spec}
            </span>
          </div>
        </div>

        {/* Right Interactive Three.js 3D Optical Glass Monolith Stage */}
        <div className="relative h-[380px] sm:h-[460px] lg:col-span-6 lg:h-[620px]">
          <KrythOpticalStage activeFacet={activeFacet} onSelectFacet={setActiveFacet} />
          {/* Feather the canvas edges gently into #F5F6FA studio ground */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side_at_50%_50%,transparent_72%,#F5F6FA_100%)]"
          />
        </div>
      </div>

      {/* Spacious scroll prompt at lower fold */}
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 pt-4 text-xs text-[#5C6678] sm:px-8 lg:px-12">
        <a
          href="#workbench"
          className="inline-flex items-center gap-2 py-1 font-medium text-[#475061] transition-colors hover:text-[#0F131A]"
        >
          <span>Scroll into workspace</span>
          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </a>
        <span className="hidden font-mono sm:inline">Zero telemetry · Windows Credential Manager</span>
      </div>
    </section>
  );
}
