import { BrowserSection } from './components/BrowserSection';
import { ControlAndStackSection } from './components/ControlAndStackSection';
import { DownloadSection } from './components/DownloadSection';
import { FaqSection } from './components/FaqSection';
import { FooterSection } from './components/FooterSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { WorkbenchSection } from './components/WorkbenchSection';

export function App() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F6FA] text-[#0F131A]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#165DFF] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <WorkbenchSection />
        <BrowserSection />
        <ControlAndStackSection />
        <DownloadSection />
        <FaqSection />
      </main>
      <FooterSection />
    </div>
  );
}

export default App;
