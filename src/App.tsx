import {useCallback, useEffect, useState} from 'react';
import {AboutSection} from './components/AboutSection';
import {ContactSection} from './components/ContactSection';
import {ExperienceAndFaqSections} from './components/ExperienceAndFaqSections';
import {FloatingQuickContact} from './components/FloatingQuickContact';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {PrivacyView} from './components/PrivacyView';
import {ProcessAndWhySections} from './components/ProcessAndWhySections';
import {ServiceDetailModal} from './components/ServiceDetailModal';
import {ServicesSection} from './components/ServicesSection';
import type {ServiceBlueprint} from './data/services';
import {useAgencyMotion} from './hooks/useScrollEffects';

type ViewMode = 'home' | 'privacy';

interface BriefPreset {
  service: string;
  note: string;
  id: number;
}

export default function App() {
  const [view, setView] = useState<ViewMode>('home');
  const [preset, setPreset] = useState<BriefPreset | null>(null);
  const [pendingHash, setPendingHash] = useState<string | null>(null);
  const [activeBlueprint, setActiveBlueprint] =
    useState<ServiceBlueprint | null>(null);

  useAgencyMotion(view);

  const scrollToHash = useCallback((hash?: string) => {
    if (!hash || hash === '#top') {
      window.scrollTo({top: 0, behavior: 'smooth'});
      return;
    }
    const targetId = hash.startsWith('#') ? hash.slice(1) : hash;
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, []);

  useEffect(() => {
    if (view === 'home' && pendingHash !== null) {
      const hashToScroll = pendingHash;
      setPendingHash(null);
      window.requestAnimationFrame(() => {
        scrollToHash(hashToScroll || undefined);
      });
    }
  }, [view, pendingHash, scrollToHash]);

  function handleNavigateHome(hash?: string) {
    if (view !== 'home') {
      setView('home');
      setPendingHash(hash ?? '');
      return;
    }
    scrollToHash(hash);
  }

  function handleOpenPrivacy() {
    setView('privacy');
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  function handleSelectPackage(service: string, note: string) {
    setPreset({service, note, id: Date.now()});
    handleNavigateHome('#contact');
  }

  return (
    <div
      className={`min-h-screen ${
        view === 'privacy' ? 'bg-white text-[#0B1221]' : 'bg-[#0B1221] text-[#0B1221]'
      }`}
    >
      <Header
        onNavigateHome={handleNavigateHome}
        forceLight={view === 'privacy'}
      />

      <main id="main">
        {view === 'privacy' ? (
          <PrivacyView onBackHome={() => handleNavigateHome()} />
        ) : (
          <>
            <HeroSection onJumpToSection={handleNavigateHome} />
            <AboutSection />
            <ServicesSection
              onJumpToContact={() => handleNavigateHome('#contact')}
            />
            <ProcessAndWhySections
              onJumpToContact={() => handleNavigateHome('#contact')}
              onOpenBlueprint={setActiveBlueprint}
            />
            <ExperienceAndFaqSections
              onSelectPackage={handleSelectPackage}
              onJumpToContact={() => handleNavigateHome('#contact')}
            />
            <ContactSection
              preset={preset}
              onOpenPrivacy={handleOpenPrivacy}
            />
          </>
        )}
      </main>

      <ServiceDetailModal
        service={activeBlueprint}
        onClose={() => setActiveBlueprint(null)}
        onDiscuss={handleSelectPackage}
      />

      <FloatingQuickContact
        onJumpToContact={() => handleNavigateHome('#contact')}
        isHomeView={view === 'home'}
      />

      <Footer
        onNavigateHome={handleNavigateHome}
        onOpenPrivacy={handleOpenPrivacy}
      />
    </div>
  );
}
