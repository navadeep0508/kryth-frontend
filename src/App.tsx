import { DownloadSection } from './components/DownloadSection';
import { FaqSection } from './components/FaqSection';
import { FooterSection } from './components/FooterSection';
import { HeroSection } from './components/HeroSection';
import { UseCasesSection } from './components/UseCasesSection';

export function App() {
  return (
    <div className="min-h-screen bg-white text-[#0B0B0F]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#0B0B0F] focus:px-5 focus:py-2.5 focus:text-[1.3rem] focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>
      <main id="main-content">
        <HeroSection />
        <UseCasesSection />
        <DownloadSection />
        <FaqSection />
      </main>
      <FooterSection />
    </div>
  );
}

export default App;
