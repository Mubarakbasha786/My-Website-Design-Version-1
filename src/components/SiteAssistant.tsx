import {useCallback, useEffect, useRef, useState, type FormEvent} from 'react';
import {
  ArrowRight,
  Compass,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import {
  buildDomSiteIndex,
  getAssistantReply,
  STARTER_CHIPS,
  TOUR_STOPS,
  type AssistantJumpLink,
  type AssistantOptionChip,
  type DomSiteIndex,
} from '../data/siteAssistantKnowledge';
import {CONTACT_INFO} from '../data/siteContent';

interface SiteAssistantProps {
  onJumpToSection: (hash: string) => void;
  onDiscussOnContact: (
    service: string,
    note: string,
    options?: {focusFirstEmpty?: boolean},
  ) => void;
  isHomeView: boolean;
}

interface ChatMessage {
  id: number;
  role: 'assistant' | 'user';
  text: string;
  jump?: AssistantJumpLink;
  options?: AssistantOptionChip[];
  isTour?: boolean;
  presetService?: string;
  showProminentCta?: boolean;
  sourceQuestion?: string;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 0,
  role: 'assistant',
  text: "Hi — I read directly from what's on this page. Ask about services or solutions, tap a chip to jump straight there, or start a quick tour.",
  presetService: 'Not sure yet',
};

export function SiteAssistant({
  onJumpToSection,
  onDiscussOnContact,
  isHomeView,
}: SiteAssistantProps) {
  const [open, setOpen] = useState(false);
  const [obscuredBySection, setObscuredBySection] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [tourStep, setTourStep] = useState<number>(0);
  const [lastContext, setLastContext] = useState({
    service: 'Not sure yet',
    question: '',
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const domIndexRef = useRef<DomSiteIndex | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const pulsedElRef = useRef<HTMLElement | null>(null);
  const nextIdRef = useRef(1);

  // Build live DOM index whenever home view mounts / updates
  useEffect(() => {
    const syncIndex = () => {
      domIndexRef.current = buildDomSiteIndex();
    };
    const raf = window.requestAnimationFrame(syncIndex);
    return () => {
      window.cancelAnimationFrame(raf);
    };
  }, [isHomeView]);

  // Clear highlight pulse cleanly on unmount
  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      pulsedElRef.current?.classList.remove('assistant-target-pulse');
    };
  }, []);

  // Hide toggle cleanly when viewing #contact (or footer on small screens) while closed
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const contactEl = document.getElementById('contact');
    const footerEl = document.querySelector('footer');
    let contactVisible = false;
    let footerVisible = false;

    const syncVisibility = () => {
      const isCompact = window.matchMedia('(max-width: 767px)').matches;
      const shouldHide =
        !open && ((isHomeView && contactVisible) || (isCompact && footerVisible));
      setObscuredBySection(shouldHide);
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
  }, [isHomeView, open]);

  // Focus input gently on desktop open; close on Escape or outside click
  useEffect(() => {
    if (!open) return;

    // Refresh live index if opened before initial frame or after view change
    if (!domIndexRef.current || (!domIndexRef.current.builtFromDom && isHomeView)) {
      domIndexRef.current = buildDomSiteIndex();
    }

    const isDesktop =
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 768px)').matches;
    const focusTimer = isDesktop
      ? window.setTimeout(() => inputRef.current?.focus(), 60)
      : null;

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
        e.preventDefault();
        setOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, {passive: true});
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      if (focusTimer !== null) window.clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, isHomeView]);

  // Scroll latest reply into view inside the chat box
  useEffect(() => {
    if (!open) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollEndRef.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [messages, open, tourStep]);

  const applyTargetPulse = useCallback((targetEl: HTMLElement | null) => {
    if (!targetEl) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }
    pulsedElRef.current?.classList.remove('assistant-target-pulse');
    pulsedElRef.current = targetEl;
    // Force reflow so clicking the same chip twice replays the pulse cleanly
    void targetEl.offsetWidth;
    targetEl.classList.add('assistant-target-pulse');

    pulseTimerRef.current = window.setTimeout(() => {
      targetEl.classList.remove('assistant-target-pulse');
      if (pulsedElRef.current === targetEl) pulsedElRef.current = null;
      pulseTimerRef.current = null;
    }, 1350);
  }, []);

  const navigateAndPulse = useCallback(
    (sectionId: string, element?: HTMLElement | null) => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isNarrow =
        typeof window !== 'undefined' &&
        window.matchMedia('(max-width: 767px)').matches;

      if (isNarrow) {
        setOpen(false);
      }

      const resolvedTarget =
        element && document.body.contains(element)
          ? element
          : document.getElementById(sectionId);

      if (isHomeView && resolvedTarget) {
        resolvedTarget.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: element && element.tagName !== 'SECTION' ? 'center' : 'start',
        });
        applyTargetPulse(resolvedTarget);
        return;
      }

      // If currently viewing Privacy Policy, navigate home first then pulse section
      onJumpToSection(`#${sectionId}`);
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        applyTargetPulse(el);
      }, 260);
    },
    [applyTargetPulse, isHomeView, onJumpToSection],
  );

  function askQuestion(rawText: string) {
    const question = rawText.trim().slice(0, 240);
    if (!question) return;

    const index = domIndexRef.current ?? buildDomSiteIndex();
    domIndexRef.current = index;

    const reply = getAssistantReply(question, index);
    const userId = nextIdRef.current++;
    const botId = nextIdRef.current++;

    setMessages((prev) => [
      ...prev.slice(-18),
      {id: userId, role: 'user', text: question},
      {
        id: botId,
        role: 'assistant',
        text: reply.text,
        jump: reply.jump,
        options: reply.options,
        isTour: reply.isTour,
        presetService: reply.presetService,
        showProminentCta: reply.showProminentCta,
        sourceQuestion: question,
      },
    ]);

    if (reply.isTour) {
      setTourStep(0);
      const firstStop = TOUR_STOPS[0];
      setLastContext({
        service: firstStop.presetService,
        question: 'Tour this page',
      });
      // Immediately glide to the first tour stop on desktop while keeping panel open
      const isNarrow = window.matchMedia('(max-width: 767px)').matches;
      if (!isNarrow) {
        navigateAndPulse(firstStop.sectionId);
      }
    } else {
      setLastContext({
        service: reply.presetService,
        question,
      });
    }

    setInput('');
  }

  function handleOptionClick(opt: AssistantOptionChip) {
    setLastContext({
      service: opt.presetService,
      question: opt.label,
    });
    navigateAndPulse(opt.sectionId, opt.element);
  }

  function handleTourSelect(stepIdx: number) {
    const stop = TOUR_STOPS[stepIdx];
    if (!stop) return;
    setTourStep(stepIdx);
    setLastContext({
      service: stop.presetService,
      question: `Interested in ${stop.step.replace(/^\d+\.\s*/, '')}`,
    });
    navigateAndPulse(stop.sectionId);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    askQuestion(input);
  }

  function buildWhatsAppHref(questionText?: string, serviceText?: string): string {
    const q = (questionText ?? lastContext.question).trim();
    const svc = (serviceText ?? lastContext.service).trim();
    const summaryParts: string[] = [];
    if (svc && svc !== 'Not sure yet') summaryParts.push(`Topic: ${svc}`);
    if (q) summaryParts.push(`Question: ${q}`);
    const msg =
      summaryParts.length > 0
        ? `Hi Mubarak, ${summaryParts.join(' | ')}`
        : "Hi Mubarak, I'd like to discuss a Zoho project.";
    return `https://wa.me/${CONTACT_INFO.whatsappDigits}?text=${encodeURIComponent(msg)}`;
  }

  function handleDiscuss(serviceOverride?: string, questionOverride?: string) {
    const topic = (questionOverride ?? lastContext.question).trim();
    const svc = serviceOverride ?? lastContext.service;
    const note = topic
      ? `Regarding: ${topic}`
      : "I'd like to discuss a Zoho project for my business.";
    setOpen(false);
    onDiscussOnContact(svc, note, {
      focusFirstEmpty: true,
    });
  }

  const activeTourStop = TOUR_STOPS[tourStep] ?? TOUR_STOPS[0];

  return (
    <div
      ref={containerRef}
      className={`quick-contact-root fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6 ${
        obscuredBySection ? 'is-hidden' : ''
      }`}
      aria-hidden={obscuredBySection ? 'true' : undefined}
    >
      {open ? (
        <div
          id="site-assistant-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Synqora Site Assistant"
          className="site-assistant-panel flex h-[min(532px,calc(100dvh-100px))] w-[min(372px,calc(100vw-32px))] flex-col overflow-hidden rounded-[16px] border border-[#E2E8F0] bg-white shadow-[0_24px_60px_-18px_rgba(7,12,23,0.36)]"
        >
          {/* Deep Navy Header */}
          <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#0B1221] px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/assets/synqora-icon-dark.png"
                alt={CONTACT_INFO.brandName}
                width={256}
                height={256}
                loading="lazy"
                decoding="async"
                className="h-8 w-8 shrink-0 object-contain"
              />
              <div className="min-w-0">
                <p className="truncate font-[Outfit,system-ui,sans-serif] text-[0.94rem] font-medium leading-[1.2] text-white">
                  {CONTACT_INFO.brandName} Concierge
                </p>
                <p className="truncate text-[0.72rem] text-[#94A3B8]">
                  Live index &middot; {CONTACT_INFO.name}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                toggleRef.current?.focus();
              }}
              aria-label="Close site concierge"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-white/12 bg-white/5 text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
            >
              <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            className="flex flex-1 flex-col gap-3 overflow-y-auto bg-[#F4F6FB]/75 px-3.5 py-3.5"
          >
            {messages.map((msg) =>
              msg.role === 'user' ? (
                <div
                  key={msg.id}
                  className="site-assistant-msg ml-auto max-w-[85%] rounded-[12px] rounded-br-[4px] bg-[#0B1221] px-3.5 py-2 text-[0.875rem] leading-[1.48] text-white"
                >
                  {msg.text}
                </div>
              ) : (
                <div
                  key={msg.id}
                  className="site-assistant-msg mr-auto flex max-w-[94%] flex-col items-start gap-2 rounded-[12px] rounded-bl-[4px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[0.875rem] leading-[1.52] text-[#0B1221] shadow-[0_1px_2px_rgba(11,18,33,0.04)]"
                >
                  <p className="m-0">{msg.text}</p>

                  {/* Clickable DOM-grounded mini-option chips */}
                  {msg.options && msg.options.length > 0 ? (
                    <div
                      className="flex flex-wrap gap-1.5 pt-0.5"
                      role="group"
                      aria-label="Matching page items"
                    >
                      {msg.options.map((opt) => (
                        <button
                          key={`${opt.sectionId}-${opt.label}`}
                          type="button"
                          onClick={() => handleOptionClick(opt)}
                          className="site-assistant-chip rounded-full border border-[#CBD5E1] bg-[#F4F6FB]/70 px-2.5 py-1 text-[0.76rem] font-medium text-[#0B1221] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {/* Guided 1-click Tour controls */}
                  {msg.isTour ? (
                    <div className="flex w-full flex-col gap-2 pt-0.5">
                      <div className="flex flex-wrap gap-1.5">
                        {TOUR_STOPS.map((stop, idx) => (
                          <button
                            key={stop.sectionId}
                            type="button"
                            onClick={() => handleTourSelect(idx)}
                            className={`rounded-[7px] border px-2 py-1 text-[0.74rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                              idx === tourStep
                                ? 'border-[#0B1221] bg-[#0B1221] text-white'
                                : 'border-[#CBD5E1] bg-[#F4F6FB]/70 text-[#475569] hover:border-[#2563EB]/50 hover:text-[#2563EB]'
                            }`}
                          >
                            {stop.step}
                          </button>
                        ))}
                      </div>
                      <p className="m-0 rounded-[8px] border border-[#E2E8F0] bg-[#F4F6FB]/65 px-2.5 py-2 text-[0.79rem] leading-[1.45] text-[#475569]">
                        {activeTourStop.note}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          handleTourSelect((tourStep + 1) % TOUR_STOPS.length)
                        }
                        className="inline-flex self-start items-center gap-1 rounded-[6px] border border-[#2563EB]/25 bg-[#F4F6FB] px-2.5 py-1 text-[0.78rem] font-medium text-[#2563EB] transition-colors hover:border-[#2563EB]/50 hover:bg-[#2563EB]/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                      >
                        <Compass className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
                        {tourStep < TOUR_STOPS.length - 1
                          ? `Next: ${TOUR_STOPS[tourStep + 1].step.replace(/^\d+\.\s*/, '')}`
                          : 'Restart tour'}
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}

                  {msg.jump ? (
                    <button
                      type="button"
                      onClick={() => navigateAndPulse(msg.jump!.sectionId)}
                      className="inline-flex items-center gap-1 rounded-[6px] border border-[#2563EB]/25 bg-[#F4F6FB] px-2.5 py-1 text-[0.78rem] font-medium text-[#2563EB] transition-colors hover:border-[#2563EB]/50 hover:bg-[#2563EB]/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      {msg.jump.label}
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    </button>
                  ) : null}

                  {msg.showProminentCta ? (
                    <div className="mt-0.5 flex w-full flex-col gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleDiscuss(msg.presetService, msg.sourceQuestion)
                        }
                        className="btn-accent-primary inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-[8px] px-3 text-[0.8rem] font-medium"
                      >
                        Send to Contact Form
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <a
                        href={buildWhatsAppHref(msg.sourceQuestion, msg.presetService)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-[8px] border border-[#CBD5E1] bg-white px-3 text-[0.8rem] font-medium text-[#0B1221] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
                        Continue on WhatsApp
                      </a>
                    </div>
                  ) : null}
                </div>
              ),
            )}

            {/* Quick-tap starter chips */}
            {messages.length === 1 ? (
              <div className="mt-1 flex flex-wrap gap-1.5" aria-label="Quick topics">
                {STARTER_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => askQuestion(chip)}
                    className="site-assistant-chip rounded-full border border-[#CBD5E1] bg-white px-3 py-1.5 text-[0.78rem] font-medium text-[#0B1221] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            ) : null}

            <div ref={scrollEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white px-3 py-2.5"
          >
            <label htmlFor="site-assistant-input" className="sr-only">
              Ask about services, solutions, process, or FAQs
            </label>
            <input
              ref={inputRef}
              id="site-assistant-input"
              type="text"
              maxLength={240}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services, solutions, FAQ..."
              className="min-h-[38px] min-w-0 flex-1 rounded-[8px] border border-[#CBD5E1] bg-[#F4F6FB]/60 px-3 text-[0.85rem] text-[#0B1221] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-2 focus:outline-offset-0 focus:outline-[#2563EB]/20"
            />
            <button
              type="submit"
              aria-label="Send question"
              disabled={!input.trim()}
              className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[8px] bg-[#0B1221] text-white transition-colors hover:bg-[#17233B] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <Send className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
            </button>
          </form>

          {/* Persistent compact lead capture footer bar */}
          <div className="flex items-center gap-2 border-t border-[#E2E8F0] bg-[#F4F6FB] px-3 py-2">
            <button
              type="button"
              onClick={() => handleDiscuss()}
              className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-[7px] bg-[#0B1221] px-2.5 text-[0.76rem] font-medium text-white transition-colors hover:bg-[#17233B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              Send to Contact Form
            </button>
            <a
              href={buildWhatsAppHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[34px] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-[7px] border border-[#CBD5E1] bg-white px-2.5 text-[0.76rem] font-medium text-[#0B1221] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>
      ) : null}

      <div className="group relative flex items-center">
        {!open ? (
          <span
            role="tooltip"
            className="pointer-events-none mr-2.5 hidden rounded-[8px] border border-white/10 bg-[#0B1221] px-2.5 py-1.5 text-[0.78rem] font-medium whitespace-nowrap text-white opacity-0 shadow-[0_8px_24px_-8px_rgba(11,18,33,0.45)] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 lg:inline-block"
          >
            Ask about this site
          </span>
        ) : null}

        <button
          ref={toggleRef}
          type="button"
          tabIndex={obscuredBySection ? -1 : 0}
          aria-expanded={open}
          aria-controls="site-assistant-panel"
          aria-label={open ? 'Close site concierge' : 'Open site concierge'}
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
