import { RELEASE } from '../data/releaseData';

interface FooterSectionProps {
  onOpenDocs: () => void;
  onNavigateHome: (sectionHash?: string) => void;
}

export function FooterSection({ onOpenDocs, onNavigateHome }: FooterSectionProps) {
  return (
    <footer className="border-t border-[#E5E6EB] bg-[#165DFF] px-[4.4rem] py-[4.8rem] text-white max-[900px]:px-[2.4rem]">
      <div className="mx-auto flex max-w-[136rem] flex-col items-start justify-between gap-[2.4rem] sm:flex-row sm:items-center">
        <div className="flex items-center gap-[1rem]">
          <span className="flex h-[3rem] w-[3rem] items-center justify-center rounded-full bg-white p-[0.4rem]">
            <img src="/brand/kryth-logo.png" alt="KRYTH" className="h-full w-full object-contain" />
          </span>
          <div>
            <div translate="no" className="text-[1.6rem] font-semibold">KRYTH</div>
            <div className="text-[1.2rem] text-white/82">
              Windows Desktop AI Assistant · © 2026 Navadeep Pullagura
            </div>
          </div>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-[2.4rem] text-[1.25rem] font-medium">
          <a
            href="#product"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('#product');
            }}
            className="text-white/90 hover:text-white"
          >
            Product
          </a>
          <a
            href="#use-cases"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('#use-cases');
            }}
            className="text-white/90 hover:text-white"
          >
            Features
          </a>
          <a
            href="/docs"
            onClick={(e) => {
              e.preventDefault();
              onOpenDocs();
            }}
            className="text-white/90 hover:text-white"
          >
            User Guide
          </a>
          <a
            href="#download"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('#download');
            }}
            className="text-white/90 hover:text-white"
          >
            Download
          </a>
          <a
            href="#faq"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('#faq');
            }}
            className="text-white/90 hover:text-white"
          >
            FAQ
          </a>
          <a
            href={RELEASE.repositoryUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="text-white/90 hover:text-white"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
