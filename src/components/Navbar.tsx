import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Download, Menu, X } from 'lucide-react';
import { KrythLogo } from './KrythLogo';
import { RELEASE } from '../data/releaseData';

const NAV_ITEMS = [
  { id: 'product', label: 'Overview', href: '#product' },
  { id: 'workbench', label: 'Workspace', href: '#workbench' },
  { id: 'browser', label: 'Browser', href: '#browser' },
  { id: 'security', label: 'Architecture', href: '#security' },
  { id: 'download', label: 'Download', href: '#download' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeId, setActiveId] = useState<string>('product');
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ['product', 'workbench', 'browser', 'security', 'download', 'faq'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            setActiveId(id === 'faq' ? 'download' : id);
          }
        }
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 px-4 sm:top-5 sm:px-6">
      {/* Scroll progress hairline pinned quietly at top edge */}
      <div
        aria-hidden="true"
        style={{ transform: `scaleX(${scrollProgress})` }}
        className="fixed inset-x-0 top-0 h-[2px] origin-left bg-[#165DFF] opacity-80"
      />

      {/* Centered Floating Frosted Architectural Capsule (inspired by MotionSites dot-hero) */}
      <div
        className={`pointer-events-auto mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 rounded-full border px-3 pl-4 transition-[background-color,border-color,box-shadow] duration-200 ${
          scrolled
            ? 'border-[rgba(13,17,24,0.12)] bg-white/88 shadow-[0_14px_40px_-16px_rgba(13,17,24,0.18)] backdrop-blur-xl'
            : 'border-[rgba(13,17,24,0.08)] bg-white/75 shadow-[0_8px_24px_-12px_rgba(13,17,24,0.08)] backdrop-blur-md'
        }`}
      >
        <a
          href="#product"
          className="inline-flex shrink-0 items-center gap-2.5 rounded-full py-1 pr-2 text-[#0D1118] transition-opacity hover:opacity-80"
          aria-label="KRYTH Home"
        >
          <KrythLogo className="h-5 w-5" width={20} height={20} />
          <span translate="no" className="font-display text-sm font-semibold tracking-[-0.015em]">
            KRYTH
          </span>
          <span translate="no" className="hidden font-mono text-[11px] text-[#5D677A] sm:inline">
            {RELEASE.versionTag}
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#EEF3FF] text-[#124ED8]'
                    : 'text-[#464F60] hover:bg-[#F4F6FA] hover:text-[#0D1118]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <a
            href={RELEASE.repositoryUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-xs font-medium text-[#464F60] transition-colors duration-150 hover:bg-[#F4F6FA] hover:text-[#0D1118]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#5D677A]" strokeWidth={1.75} aria-hidden="true" />
          </a>
          <a
            href="#download"
            className="group relative inline-flex h-9 items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full bg-[#165DFF] px-4 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_8px_20px_-6px_rgba(22,93,255,0.5)] transition-[background-color,transform] duration-150 hover:bg-[#0E4FD8] active:scale-[0.98]"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Download</span>
          </a>
        </div>

        <button
          ref={toggleBtnRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(13,17,24,0.08)] bg-[#F4F6FA] text-[#0D1118] transition-colors duration-150 hover:bg-[#EBEFF6] lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="pointer-events-auto mx-auto mt-2 max-w-md rounded-2xl border border-[rgba(13,17,24,0.1)] bg-white/96 p-4 shadow-[0_24px_48px_-16px_rgba(13,17,24,0.22)] backdrop-blur-xl lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-11 items-center rounded-xl px-4 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  activeId === item.id
                    ? 'bg-[#EEF3FF] text-[#124ED8]'
                    : 'text-[#464F60] hover:bg-[#F4F6FA] hover:text-[#0D1118]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-[rgba(13,17,24,0.08)] pt-3">
            <a
              href="#download"
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#165DFF] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#0E4FD8]"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Download for Windows</span>
            </a>
            <a
              href={RELEASE.repositoryUrl}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[rgba(13,17,24,0.1)] bg-white px-5 py-2.5 text-sm font-medium text-[#0D1118] transition-colors duration-150 hover:bg-[#F4F6FA]"
            >
              <span>View on GitHub</span>
              <ArrowUpRight className="h-4 w-4 text-[#5D677A]" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
