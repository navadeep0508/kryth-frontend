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
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden border-b border-[rgba(13,17,24,0.08)] bg-[#F4F6FA] pt-24 pb-5 sm:pt-24 sm:pb-6"
    >
      {/* Top Monumental Centered Editorial Block — zero side column boxes, vast studio air */}
      <div className="hero-settle relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-6 text-center sm:px-8">
        <p className="font-mono text-xs text-[#5D677A]">
          <span translate="no">Windows 10 &amp; 11 (x64)</span> · <span translate="no">{RELEASE.versionTag}</span> · {RELEASE.size}
        </p>

        <h1 className="mt-3 font-display text-[40px] font-medium leading-[0.98] tracking-[-0.04em] text-[#0D1118] text-balance sm:text-[60px] lg:text-[72px]">
          Build, browse, and verify in one calm window
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-[1.6] text-[#464F60] text-pretty sm:text-[17px]">
          Ask in plain English. <span translate="no">KRYTH</span> reads your repository, stages diffs, drives <span translate="no">ConPTY</span> and embedded <span translate="no">Edge WebView2</span>, and checks results locally.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#download"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#165DFF] px-7 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_14px_32px_-10px_rgba(22,93,255,0.5)] transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[#0E4FD8] active:scale-[0.98]"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Download for Windows</span>
          </a>
          <a
            href="#workbench"
            className="inline-flex h-11 items-center rounded-full border border-[rgba(13,17,24,0.12)] bg-white px-7 text-sm font-medium text-[#0D1118] shadow-[0_1px_2px_rgba(13,17,24,0.04)] transition-[background-color,border-color,transform] duration-150 hover:-translate-y-px hover:border-[rgba(13,17,24,0.24)] active:scale-[0.98]"
          >
            Enter 3D space
          </a>
        </div>
      </div>

      {/* Edge-to-Edge Panoramic Interactive 3D Three.js Stage commanding the center-lower canvas */}
      <div className="relative mx-auto mt-2 h-[320px] w-full max-w-6xl sm:h-[370px] lg:h-[400px]">
        <KrythOpticalStage activeFacet={activeFacet} onSelectFacet={setActiveFacet} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side_at_50%_50%,transparent_76%,#F4F6FA_100%)]"
        />
      </div>

      {/* Clean Architectural Footer Bar of Hero */}
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-6 pt-3 text-xs text-[#5D677A] sm:px-8 lg:px-12">
        <div aria-live="polite" className="inline-flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-[#15803D]" aria-hidden="true" />
          <span className="font-medium text-[#0D1118]">{currentFacet.label}</span>
          <span translate="no" className="hidden font-mono text-[#5D677A] sm:inline">
            {currentFacet.spec}
          </span>
        </div>

        <a
          href="#workbench"
          className="inline-flex items-center gap-2 font-medium text-[#464F60] transition-colors hover:text-[#0D1118]"
        >
          <span>Scroll into space</span>
          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
