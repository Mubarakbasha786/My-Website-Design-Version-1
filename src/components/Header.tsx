import {useEffect, useRef, useState} from 'react';
import {Menu, X} from 'lucide-react';
import {CONTACT_INFO, NAV_LINKS} from '../data/siteContent';
import {useHeaderOverLight} from '../hooks/useScrollEffects';

interface HeaderProps {
  onNavigateHome: (hash?: string) => void;
  forceLight?: boolean;
}

export function Header({onNavigateHome, forceLight = false}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const scrolledOverLight = useHeaderOverLight();
  const isLight = forceLight || scrolledOverLight;
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  function handleNavClick(hash?: string) {
    setMenuOpen(false);
    onNavigateHome(hash);
  }

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[100] focus:rounded-[8px] focus:bg-[#2563EB] focus:px-5 focus:py-3 focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <header
        className={`site-header sticky top-0 z-50 ${isLight ? 'is-light' : ''}`}
      >
        <div className="mx-auto flex min-h-[72px] w-full max-w-[1128px] flex-wrap items-center justify-between gap-4 px-5 md:flex-nowrap md:gap-8 md:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick();
            }}
            aria-label={`${CONTACT_INFO.brandName} home`}
            className="brand-link flex min-h-[44px] shrink-0 items-center whitespace-nowrap"
          >
            <img
              src={
                isLight
                  ? '/assets/synqora-logo-light.png'
                  : '/assets/synqora-logo-dark.png'
              }
              alt={CONTACT_INFO.brandName}
              width={734}
              height={228}
              loading="eager"
              decoding="async"
              className="h-8 w-auto shrink-0 object-contain"
            />
          </a>

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border transition-colors lg:hidden ${
              isLight
                ? 'border-[#E2E8F0] bg-white text-[#0B1221] hover:border-[#2563EB]'
                : 'border-white/15 bg-white/5 text-white hover:border-[#60A5FA]'
            }`}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <nav
            id="site-nav"
            aria-label="Main"
            className={`${
              menuOpen ? 'mobile-nav-open flex' : 'hidden'
            } w-full flex-col items-stretch pb-5 pt-2 text-[0.9375rem] lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-7 lg:p-0 ${
              isLight ? 'text-[#475569]' : 'text-[#CBD5E1]'
            }`}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className={`nav-link-underline flex min-h-[48px] shrink-0 items-center whitespace-nowrap border-b py-1.5 font-medium transition-colors lg:min-h-[44px] lg:border-0 lg:py-0 ${
                  isLight
                    ? 'border-[#E2E8F0] hover:text-[#0B1221]'
                    : 'border-white/10 hover:text-white'
                }`}
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#contact');
              }}
              className={`mt-3.5 inline-flex min-h-[42px] shrink-0 items-center justify-center whitespace-nowrap rounded-[8px] px-5 text-[0.9375rem] font-medium lg:mt-0 ${
                isLight ? 'btn-navy-primary' : 'btn-accent-primary'
              }`}
            >
              Get in Touch
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
