import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {ArrowRight, Check, Copy} from 'lucide-react';
import {CONTACT_INFO, DELUGE_SNIPPETS} from '../data/siteContent';
import {useDelugeCardMotion} from '../hooks/useScrollEffects';

interface HeroSectionProps {
  onJumpToSection: (hash: string) => void;
}

export function HeroSection({onJumpToSection}: HeroSectionProps) {
  useDelugeCardMotion();
  const [activeId, setActiveId] = useState(DELUGE_SNIPPETS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const copyTimerRef = useRef<number | null>(null);

  const activeSnippet =
    DELUGE_SNIPPETS.find((s) => s.id === activeId) ?? DELUGE_SNIPPETS[0];

  const syncIndicator = useCallback((instant = false) => {
    const listEl = tablistRef.current;
    const activeBtn = tabRefs.current[activeId];
    if (!listEl || !activeBtn) return;

    if (instant) {
      listEl.classList.add('is-tab-measuring');
    }
    listEl.style.setProperty('--tab-x', `${activeBtn.offsetLeft}px`);
    listEl.style.setProperty('--tab-y', `${activeBtn.offsetTop}px`);
    listEl.style.setProperty('--tab-w', `${activeBtn.offsetWidth}px`);
    listEl.style.setProperty('--tab-h', `${activeBtn.offsetHeight}px`);
    listEl.style.setProperty('--tab-opacity', '1');

    if (instant) {
      // Force layout flush before re-enabling slide transition
      void listEl.offsetWidth;
      listEl.classList.remove('is-tab-measuring');
    }
  }, [activeId]);

  const syncIndicatorRef = useRef(syncIndicator);
  syncIndicatorRef.current = syncIndicator;

  useLayoutEffect(() => {
    syncIndicator(false);
  }, [syncIndicator]);

  useEffect(() => {
    const listEl = tablistRef.current;
    if (!listEl) return;

    syncIndicatorRef.current(true);
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => syncIndicatorRef.current(true));
      resizeObserver.observe(listEl);
    }
    const onResize = () => syncIndicatorRef.current(true);
    window.addEventListener('resize', onResize, {passive: true});

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    try {
      await navigator.clipboard.writeText(activeSnippet.plainCode);
      setCopiedId(activeSnippet.id);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId((current) =>
          current === activeSnippet.id ? null : current,
        );
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      setCopiedId(null);
    }
  }

  const isCopied = copiedId === activeSnippet.id;

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="stack-section stack-section--hero dark-grid-surface z-[1] bg-[#0B1221] pt-14 md:pt-20"
    >
      <div
        aria-hidden="true"
        className="ambient-orb ambient-orb--blue -right-24 -top-28 h-[560px] w-[560px]"
      />
      <div
        aria-hidden="true"
        className="ambient-orb ambient-orb--violet -left-28 bottom-[-120px] h-[480px] w-[480px]"
      />

      <div className="stack-inner relative mx-auto grid w-full max-w-[1128px] items-center gap-12 px-5 md:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
        <div className="flex min-w-0 flex-col gap-6">
          <p className="hero-stagger hero-stagger-1 self-start font-mono text-[0.78rem] font-medium tracking-[0.07em] uppercase text-[#60A5FA]">
            {CONTACT_INFO.role}
          </p>

          <h1
            id="hero-title"
            className="hero-stagger hero-stagger-2 text-[clamp(2.35rem,1.35rem+4vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.025em] text-white"
          >
            I move your business off spreadsheets and{' '}
            <span className="gradient-text">onto Zoho</span>.
          </h1>

          <p className="hero-stagger hero-stagger-3 max-w-[34rem] text-[clamp(1.05rem,1rem+0.3vw,1.16rem)] leading-[1.7] text-[#CBD5E1]">
            I build{' '}
            <span className="font-semibold text-white">Zoho Creator apps</span>,{' '}
            <span className="font-semibold text-white">Deluge automation</span>{' '}
            and{' '}
            <span className="font-semibold text-white">
              CRM, Books and Inventory
            </span>{' '}
            setups, plus{' '}
            <span className="font-semibold text-white">AI agents</span> that run
            the routine steps of your workflow.
          </p>

          <div className="hero-stagger hero-stagger-4 flex flex-wrap items-center gap-x-5 gap-y-3.5 pt-1">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onJumpToSection('#contact');
              }}
              className="btn-accent-primary group inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[10px] px-7 text-[1rem] font-medium"
            >
              Request a quotation
              <ArrowRight
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              />
            </a>

            <a
              href="#services"
              onClick={(e) => {
                e.preventDefault();
                onJumpToSection('#services');
              }}
              className="btn-glass-dark inline-flex min-h-[52px] shrink-0 items-center whitespace-nowrap rounded-[10px] px-6 text-[1rem] font-medium"
            >
              See what I build
            </a>
          </div>

          <p className="hero-stagger hero-stagger-5 text-[0.9375rem] text-[#94A3B8]">
            Tell me about your process and I reply with what I would build and
            how long it takes.
          </p>
        </div>

        <div className="deluge-card-wrap min-w-0">
          <div
            data-deluge-card
            className="deluge-preview-card overflow-hidden rounded-[16px] border border-white/12 bg-[#0F172A]/80 shadow-[0_30px_70px_-24px_rgba(37,99,235,0.42)] backdrop-blur-[14px]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.04] px-3.5 py-2.5 md:px-4">
              <div
                ref={tablistRef}
                role="tablist"
                aria-label="Deluge script examples"
                className="deluge-tablist relative flex flex-wrap items-center gap-1"
              >
                <span
                  aria-hidden="true"
                  className="deluge-tab-indicator pointer-events-none absolute left-0 top-0 rounded-[6px] bg-[#2563EB]/25 ring-1 ring-[#60A5FA]/40"
                />
                {DELUGE_SNIPPETS.map((snippet, idx) => {
                  const isActive = snippet.id === activeSnippet.id;
                  return (
                    <button
                      key={snippet.id}
                      id={`deluge-tab-${snippet.id}`}
                      ref={(el) => {
                        tabRefs.current[snippet.id] = el;
                      }}
                      role="tab"
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      aria-selected={isActive}
                      aria-controls={`deluge-panel-${snippet.id}`}
                      onClick={() => setActiveId(snippet.id)}
                      onKeyDown={(e) => {
                        let nextIdx: number | null = null;
                        if (e.key === 'ArrowRight') {
                          nextIdx = (idx + 1) % DELUGE_SNIPPETS.length;
                        } else if (e.key === 'ArrowLeft') {
                          nextIdx =
                            (idx - 1 + DELUGE_SNIPPETS.length) %
                            DELUGE_SNIPPETS.length;
                        } else if (e.key === 'Home') {
                          nextIdx = 0;
                        } else if (e.key === 'End') {
                          nextIdx = DELUGE_SNIPPETS.length - 1;
                        }
                        if (nextIdx !== null) {
                          e.preventDefault();
                          const nextSnippet = DELUGE_SNIPPETS[nextIdx];
                          setActiveId(nextSnippet.id);
                          tabRefs.current[nextSnippet.id]?.focus();
                        }
                      }}
                      className={`deluge-tab-btn relative z-[1] whitespace-nowrap rounded-[6px] px-2.5 py-1.5 font-mono text-[0.75rem] transition-colors ${
                        isActive
                          ? 'font-medium text-white'
                          : 'text-[#94A3B8] hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {snippet.filename}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                aria-label={`Copy ${activeSnippet.filename} snippet`}
                className={`deluge-copy-btn inline-flex min-h-[30px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[6px] px-2 font-mono text-[0.75rem] ${
                  isCopied
                    ? 'is-copied bg-[#2563EB]/20 text-[#60A5FA]'
                    : 'text-[#94A3B8] hover:bg-white/10 hover:text-white'
                }`}
              >
                {isCopied ? (
                  <span
                    key="copied"
                    className="deluge-copy-feedback inline-flex items-center gap-1.5"
                  >
                    <Check className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                    <span className="text-[#60A5FA]">Copied</span>
                  </span>
                ) : (
                  <span
                    key="copy"
                    className="deluge-copy-feedback inline-flex items-center gap-1.5"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </span>
                )}
              </button>
            </div>

            <pre
              id={`deluge-panel-${activeSnippet.id}`}
              tabIndex={0}
              role="tabpanel"
              aria-labelledby={`deluge-tab-${activeSnippet.id}`}
              aria-label={activeSnippet.ariaLabel}
              className="m-0 min-h-[244px] overflow-x-auto p-5 font-mono text-[0.8125rem] leading-[1.85] text-[#E2E8F0] focus-visible:outline-offset-[-3px] md:min-h-[276px] md:p-6 md:text-[0.85rem]"
            >
              <code key={activeSnippet.id} className="deluge-code-panel block">
                {activeSnippet.lines.map((tokens, lineIdx) => (
                  <span key={`${activeSnippet.id}-${lineIdx}`} className="block">
                    {tokens.map((tok, tokIdx) => (
                      <span
                        key={tokIdx}
                        className={
                          tok.type === 'com'
                            ? 'deluge-com'
                            : tok.type === 'key'
                              ? 'deluge-key'
                              : tok.type === 'str'
                                ? 'deluge-str'
                                : undefined
                        }
                      >
                        {tok.text}
                      </span>
                    ))}
                  </span>
                ))}
              </code>
            </pre>

            <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.03] px-4 py-2.5 font-mono text-[0.75rem] text-[#94A3B8]">
              <span>Zoho Creator · CRM · Books</span>
              <span className="font-medium text-[#A78BFA]">
                {activeSnippet.label}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
