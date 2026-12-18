import {useEffect, useRef, useState} from 'react';
import {ArrowDownRight, Mail, MessageCircle, X} from 'lucide-react';
import {CONTACT_INFO} from '../data/siteContent';

interface FloatingQuickContactProps {
  onJumpToContact: () => void;
  isHomeView: boolean;
}

export function FloatingQuickContact({
  onJumpToContact,
  isHomeView,
}: FloatingQuickContactProps) {
  const [open, setOpen] = useState(false);
  const [obscuredBySection, setObscuredBySection] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Hide gracefully when viewing the #contact section (or footer on small screens)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const contactEl = document.getElementById('contact');
    const footerEl = document.querySelector('footer');
    let contactVisible = false;
    let footerVisible = false;

    const syncVisibility = () => {
      const isCompact = window.matchMedia('(max-width: 767px)').matches;
      const shouldHide =
        (isHomeView && contactVisible) || (isCompact && footerVisible);
      setObscuredBySection(shouldHide);
      if (shouldHide) setOpen(false);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === contactEl) {
            contactVisible = entry.isIntersecting;
          } else if (entry.target === footerEl) {
            footerVisible = entry.isIntersecting;
          }
        });
        syncVisibility();
      },
      {threshold: 0.12},
    );

    if (contactEl && isHomeView) observer.observe(contactEl);
    if (footerEl) observer.observe(footerEl);

    window.addEventListener('resize', syncVisibility, {passive: true});
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncVisibility);
    };
  }, [isHomeView]);

  // Close on outside click or Escape key
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e: MouseEvent | TouchEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, {passive: true});
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className={`quick-contact-root fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6 ${
        obscuredBySection ? 'is-hidden' : ''
      }`}
      aria-hidden={obscuredBySection ? 'true' : undefined}
    >
      {open ? (
        <div
          id="quick-contact-menu"
          role="menu"
          aria-label="Quick contact options"
          className="quick-contact-menu flex min-w-[228px] flex-col gap-1 rounded-[14px] border border-[#E2E8F0] bg-white/95 p-2 shadow-[0_20px_50px_-18px_rgba(11,18,33,0.28)] backdrop-blur-md"
        >
          <a
            role="menuitem"
            href={`https://wa.me/${CONTACT_INFO.whatsappDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex min-h-[44px] items-center gap-3 rounded-[9px] px-3 py-2 text-[0.9rem] font-medium text-[#0B1221] transition-colors hover:bg-[#F4F6FB] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2563EB]"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[7px] bg-[#2563EB]/10 text-[#2563EB]">
              <MessageCircle className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span>WhatsApp</span>
          </a>

          <a
            role="menuitem"
            href={`mailto:${CONTACT_INFO.email}`}
            onClick={() => setOpen(false)}
            className="flex min-h-[44px] items-center gap-3 rounded-[9px] px-3 py-2 text-[0.9rem] font-medium text-[#0B1221] transition-colors hover:bg-[#F4F6FB] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2563EB]"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[7px] bg-[#7C3AED]/10 text-[#7C3AED]">
              <Mail className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span>Email</span>
          </a>

          <button
            role="menuitem"
            type="button"
            onClick={() => {
              setOpen(false);
              onJumpToContact();
            }}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-[9px] px-3 py-2 text-left text-[0.9rem] font-medium text-[#0B1221] transition-colors hover:bg-[#F4F6FB] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2563EB]"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[7px] bg-[#0B1221]/8 text-[#0B1221]">
              <ArrowDownRight className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span>Jump to Contact Form</span>
          </button>
        </div>
      ) : null}

      <div className="group relative flex items-center">
        {!open ? (
          <span
            role="tooltip"
            className="pointer-events-none mr-2.5 hidden rounded-[8px] border border-white/10 bg-[#0B1221] px-2.5 py-1.5 text-[0.78rem] font-medium whitespace-nowrap text-white opacity-0 shadow-[0_8px_24px_-8px_rgba(11,18,33,0.45)] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 lg:inline-block"
          >
            Quick Chat
          </span>
        ) : null}

        <button
          ref={buttonRef}
          type="button"
          tabIndex={obscuredBySection ? -1 : 0}
          aria-expanded={open}
          aria-controls="quick-contact-menu"
          aria-haspopup="menu"
          aria-label={open ? 'Close quick contact menu' : 'Open quick contact menu'}
          onClick={() => setOpen((prev) => !prev)}
          className={`quick-contact-trigger inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#0B1221] text-white shadow-[0_12px_28px_-10px_rgba(11,18,33,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:h-[50px] sm:w-[50px] ${
            open ? 'is-open' : ''
          }`}
        >
          {open ? (
            <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          ) : (
            <MessageCircle className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
