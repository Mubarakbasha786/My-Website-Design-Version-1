import {useCallback, useEffect, useState} from 'react';
import {AboutSection} from './components/AboutSection';
import {ContactSection} from './components/ContactSection';
import {ExperienceAndFaqSections} from './components/ExperienceAndFaqSections';
import {Footer} from './components/Footer';
import {SiteAssistant} from './components/SiteAssistant';
import {Header} from './components/Header';
import {SynqoraNeonIntro} from './components/SynqoraNeonIntro';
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
  focusFirstEmpty?: boolean;
}

export default function App() {
  const [view, setView] = useState<ViewMode>('home');
  const [preset, setPreset] = useState<BriefPreset | null>(null);
  const [pendingHash, setPendingHash] = useState<string | null>(null);
  const [activeBlueprint, setActiveBlueprint] =
    useState<ServiceBlueprint | null>(null);

  useAgencyMotion(view);

  const scrollToHash = useCallback((hash?: string) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';

    if (!hash || hash === '#top') {
      window.scrollTo({top: 0, behavior});
      return;
    }
    const targetId = hash.startsWith('#') ? hash.slice(1) : hash;
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({behavior, block: 'start'});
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

  useEffect(() => {
    const cleanUrl = `${window.location.origin}${window.location.pathname}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = cleanUrl;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = cleanUrl;
  }, []);

  function handleOpenPrivacy() {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setView('privacy');
    window.scrollTo({top: 0, behavior: prefersReduced ? 'auto' : 'smooth'});
  }

  function handleSelectPackage(
    service: string,
    note: string,
    options?: {focusFirstEmpty?: boolean},
  ) {
    setPreset({
      service,
      note,
      id: Date.now(),
      focusFirstEmpty: options?.focusFirstEmpty,
    });
    if (options?.focusFirstEmpty) {
      // Wait for modal unmount cleanup to restore document.body overflow before scrolling
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          handleNavigateHome('#contact');
        });
      });
      return;
    }
    handleNavigateHome('#contact');
  }

  return (
    <div
      className={`min-h-screen ${
        view === 'privacy' ? 'bg-white text-[#0B1221]' : 'bg-[#0B1221] text-[#0B1221]'
      }`}
    >
      <SynqoraNeonIntro />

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

      <SiteAssistant
        onJumpToSection={handleNavigateHome}
        onDiscussOnContact={handleSelectPackage}
        isHomeView={view === 'home'}
      />

      <Footer
        onNavigateHome={handleNavigateHome}
        onOpenPrivacy={handleOpenPrivacy}
      />
    </div>
  );
}
