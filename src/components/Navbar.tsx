import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Download, Menu, X } from 'lucide-react';
import { KrythLogo } from './KrythLogo';
import { RELEASE } from '../data/releaseData';

const NAV_ITEMS = [
  { id: 'product', label: 'Overview', href: '#product' },
  { id: 'workbench', label: 'Workbench', href: '#workbench' },
  { id: 'browser', label: 'Browser', href: '#browser' },
  { id: 'security', label: 'Control & Stack', href: '#security' },
  { id: 'download', label: 'Download', href: '#download' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('product');
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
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
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-150 ${
        scrolled
          ? 'border-b border-[rgba(17,19,24,0.08)] bg-[#F7F8FA]/95 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <a
          href="#product"
          className="inline-flex shrink-0 items-center gap-2.5 rounded-md py-1 pr-2 text-[#111318] transition-opacity hover:opacity-80"
          aria-label="KRYTH Home"
        >
          <KrythLogo className="h-5 w-5" width={20} height={20} />
          <span translate="no" className="font-display text-base font-semibold leading-none tracking-[-0.01em]">
            KRYTH
          </span>
          <span translate="no" className="hidden font-mono text-xs text-[#5C6373] sm:inline">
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
                className={`rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.06)]'
                    : 'text-[#434957] hover:text-[#111318]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <a
            href={RELEASE.repositoryUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-[#434957] transition-colors duration-150 hover:text-[#111318]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-4 w-4 text-[#5C6373]" strokeWidth={1.75} aria-hidden="true" />
          </a>
          <a
            href="#download"
            className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg bg-[#165DFF] px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#0E4FD8] active:scale-[0.98]"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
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
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[rgba(17,19,24,0.1)] bg-white text-[#111318] transition-colors duration-150 hover:bg-[#EFF1F5] lg:hidden"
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
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-[rgba(17,19,24,0.08)] bg-white px-4 py-4 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-11 items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  activeId === item.id
                    ? 'bg-[#EEF3FF] text-[#124ED8]'
                    : 'text-[#434957] hover:bg-[#F7F8FA] hover:text-[#111318]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-[rgba(17,19,24,0.08)] pt-3">
            <a
              href="#download"
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#165DFF] px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#0E4FD8]"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Download for Windows</span>
            </a>
            <a
              href={RELEASE.repositoryUrl}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[rgba(17,19,24,0.1)] bg-white px-4 py-2.5 text-sm font-medium text-[#111318] transition-colors duration-150 hover:bg-[#F7F8FA]"
            >
              <span>View on GitHub</span>
              <ArrowUpRight className="h-4 w-4 text-[#5C6373]" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
