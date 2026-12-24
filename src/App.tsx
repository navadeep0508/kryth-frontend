import { ArrowUp } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { DocsPage } from './components/DocsPage';
import { DownloadSection } from './components/DownloadSection';
import { FaqSection } from './components/FaqSection';
import { FooterSection } from './components/FooterSection';
import { HeroSection } from './components/HeroSection';
import { UseCasesSection } from './components/UseCasesSection';

type PageRoute = 'home' | 'docs';

function detectRoute(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === '/docs' || path.startsWith('/docs/') || hash.startsWith('#/docs')) {
    return 'docs';
  }
  return 'home';
}

export function App() {
  const [route, setRoute] = useState<PageRoute>(detectRoute);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 200);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(detectRoute());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  const openDocs = () => {
    window.history.pushState({}, '', '/docs');
    setRoute('docs');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openHome = (sectionHash?: string) => {
    window.history.pushState({}, '', sectionHash ? `/${sectionHash}` : '/');
    setRoute('home');
    if (sectionHash) {
      window.setTimeout(() => {
        const el = document.querySelector(sectionHash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const rootClasses = 'min-h-screen bg-white text-[#111827]';

  if (route === 'docs') {
    return (
      <div className="min-h-screen bg-[#F5F5F7] text-[#111827]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#0B0B0F] focus:px-5 focus:py-2.5 focus:text-[1.3rem] focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>
        <DocsPage
          onBackHome={() => openHome()}
          onJumpToDownload={() => openHome('#download')}
        />
        <FooterSection onOpenDocs={openDocs} onNavigateHome={openHome} />
        <BackToTop visible={scrolled} />
      </div>
    );
  }

  return (
    <div className={rootClasses}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#0B0B0F] focus:px-5 focus:py-2.5 focus:text-[1.3rem] focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>
      <main id="main-content">
        <HeroSection onOpenDocs={openDocs} />
        <UseCasesSection />
        <DownloadSection onOpenDocs={openDocs} />
        <FaqSection />
      </main>
      <FooterSection onOpenDocs={openDocs} onNavigateHome={openHome} />
      <BackToTop visible={scrolled} />
    </div>
  );
}

function BackToTop({ visible }: { visible: boolean }) {
  const handleClick = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Back to top"
      className={`fixed bottom-6 right-20 z-[100] h-[3.6rem] w-[3.6rem] rounded-full border border-[#E5E6EB] bg-white px-[1rem] text-[#111827] transition-colors hover:bg-[#F5F5F7] transition-opacity duration-300 ${visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
    >
      <ArrowUp className="h-[1.5rem] w-[1.5rem]" aria-hidden="true" />
    </button>
  );
}

export default App;
