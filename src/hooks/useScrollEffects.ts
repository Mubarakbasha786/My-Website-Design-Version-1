import {useEffect, useState} from 'react';

/**
 * Evaluates cubic-bezier(0.22, 1, 0.36, 1) for native GPU-composited
 * scroll choreography with zero external animation libraries.
 */
function easeAgencyCurve(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  if (x === 0 || x === 1) return x;
  // Newton-Raphson solve for cubic-bezier(p1x=0.22, p1y=1, p2x=0.36, p2y=1)
  const p1x = 0.22;
  const p2x = 0.36;
  const p1y = 1.0;
  const p2y = 1.0;
  let u = x;
  for (let i = 0; i < 5; i += 1) {
    const inv = 1 - u;
    const bx = 3 * inv * inv * u * p1x + 3 * inv * u * u * p2x + u * u * u;
    const dx =
      3 * inv * inv * p1x +
      6 * inv * u * (p2x - p1x) +
      3 * u * u * (1 - p2x);
    if (Math.abs(dx) < 1e-5) break;
    u = Math.max(0, Math.min(1, u - (bx - x) / dx));
  }
  const inv = 1 - u;
  return 3 * inv * inv * u * p1y + 3 * inv * u * u * p2y + u * u * u;
}

export function useHeaderOverLight(): boolean {
  const [overLight, setOverLight] = useState(false);

  useEffect(() => {
    function handleScroll() {
      const hero = document.getElementById('top');
      if (!hero) {
        setOverLight(true);
        return;
      }
      const rect = hero.getBoundingClientRect();
      setOverLight(rect.bottom <= 88);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, {passive: true});
    window.addEventListener('resize', handleScroll, {passive: true});
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return overLight;
}

export function useAgencyMotion(dependencyKey: string) {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal]'),
    );

    /* ---------- 1. Staggered Card Reveal (80ms sibling stagger) ---------- */
    let revealObserver: IntersectionObserver | null = null;
    const timers: number[] = [];

    if (nodes.length > 0) {
      if (prefersReduced || typeof IntersectionObserver === 'undefined') {
        nodes.forEach((node) => node.classList.add('is-visible'));
      } else {
        revealObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                const el = entry.target as HTMLElement;
                let delaySec = 0;
                if (el.parentElement) {
                  const siblings = Array.from(el.parentElement.children).filter(
                    (child) => child.hasAttribute('data-reveal'),
                  );
                  const idx = siblings.indexOf(el);
                  if (idx > 0 && siblings.length > 1) {
                    delaySec = (idx % 3) * 0.08;
                  }
                }
                el.style.transitionDelay =
                  delaySec > 0 ? `${delaySec.toFixed(2)}s` : '';
                el.classList.add('is-visible');
                revealObserver?.unobserve(el);

                const clearTimer = window.setTimeout(() => {
                  el.style.transitionDelay = '';
                  el.style.willChange = 'auto';
                }, Math.round((delaySec + 0.64) * 1000));
                timers.push(clearTimer);
              }
            });
          },
          {threshold: 0.1, rootMargin: '0px 0px -32px 0px'},
        );

        nodes.forEach((node) => {
          if (!node.classList.contains('is-visible')) {
            revealObserver?.observe(node);
          }
        });
      }
    }

    /* ---------- 2. Native Overlapping Stacked-Section Deck (Zero Libraries) ---------- */
    const sections =
      dependencyKey === 'home'
        ? Array.from(document.querySelectorAll<HTMLElement>('.stack-section'))
        : [];
    const inners = sections.map((sec) =>
      sec.querySelector<HTMLElement>('.stack-inner'),
    );

    const resetDeckVars = () => {
      sections.forEach((sec, idx) => {
        sec.style.setProperty('--stack-enter-y', '0px');
        const inner = inners[idx];
        if (inner) {
          inner.style.setProperty('--stack-recede-y', '0px');
          inner.style.setProperty('--stack-recede-scale', '1');
          inner.style.setProperty('--stack-recede-opacity', '1');
        }
      });
    };

    let deckObserver: IntersectionObserver | null = null;
    let deckRaf: number | null = null;
    const activeDeckIndices = new Set<number>();

    const updateDeck = () => {
      deckRaf = null;
      if (sections.length === 0) return;

      const vh = window.innerHeight || 1;
      const vw = window.innerWidth || 1024;
      const isDesktop = vw >= 1024;
      const isTablet = vw >= 768 && vw < 1024;

      const maxEnterY = isDesktop ? 24 : isTablet ? 16 : 10;
      const maxRecedeY = isDesktop ? 20 : isTablet ? 10 : 0;
      const maxScaleDrop = isDesktop ? 0.025 : isTablet ? 0.012 : 0; // scale(0.975) on desktop
      const maxDimDrop = isDesktop ? 0.1 : isTablet ? 0.06 : 0;

      sections.forEach((sec, idx) => {
        // Incoming section glides smoothly upward with cubic-bezier(0.22, 1, 0.36, 1)
        if (idx > 0 && activeDeckIndices.has(idx)) {
          const rect = sec.getBoundingClientRect();
          const rawEnter = (vh * 1.02 - rect.top) / (vh * 0.52);
          const easedEnter = easeAgencyCurve(rawEnter);
          const enterY = (1 - easedEnter) * maxEnterY;
          sec.style.setProperty('--stack-enter-y', `${enterY.toFixed(2)}px`);
        } else if (idx > 0) {
          const rect = sec.getBoundingClientRect();
          const settledY = rect.top <= vh * 0.5 ? 0 : maxEnterY;
          sec.style.setProperty('--stack-enter-y', `${settledY.toFixed(2)}px`);
        }

        // Receding section scales gently to 0.975 & dims slightly as next section overlaps it
        const inner = inners[idx];
        const nextSec = sections[idx + 1];
        if (!inner || !nextSec) return;

        if (!isDesktop && !isTablet) {
          inner.style.setProperty('--stack-recede-y', '0px');
          inner.style.setProperty('--stack-recede-scale', '1');
          inner.style.setProperty('--stack-recede-opacity', '1');
          return;
        }

        const nextRect = nextSec.getBoundingClientRect();
        const rawOverlap = (vh - nextRect.top) / (vh * 0.85);
        const easedOverlap = easeAgencyCurve(rawOverlap);

        const recedeY = -easedOverlap * maxRecedeY;
        const recedeScale = 1 - easedOverlap * maxScaleDrop;
        const recedeOpacity = 1 - easedOverlap * maxDimDrop;

        inner.style.setProperty('--stack-recede-y', `${recedeY.toFixed(2)}px`);
        inner.style.setProperty(
          '--stack-recede-scale',
          recedeScale.toFixed(4),
        );
        inner.style.setProperty(
          '--stack-recede-opacity',
          recedeOpacity.toFixed(3),
        );
      });
    };

    const scheduleDeck = () => {
      if (deckRaf === null) {
        deckRaf = window.requestAnimationFrame(updateDeck);
      }
    };

    if (prefersReduced) {
      resetDeckVars();
    } else if (sections.length > 0) {
      if (typeof IntersectionObserver !== 'undefined') {
        deckObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const idx = sections.indexOf(entry.target as HTMLElement);
              if (idx < 0) return;
              if (entry.isIntersecting) {
                activeDeckIndices.add(idx);
              } else {
                activeDeckIndices.delete(idx);
              }
            });
            scheduleDeck();
          },
          {rootMargin: '25% 0px 25% 0px', threshold: 0},
        );
        sections.forEach((sec, idx) => {
          activeDeckIndices.add(idx);
          deckObserver?.observe(sec);
        });
      } else {
        sections.forEach((_, idx) => activeDeckIndices.add(idx));
      }

      updateDeck();
      window.addEventListener('scroll', scheduleDeck, {passive: true});
      window.addEventListener('resize', scheduleDeck, {passive: true});
    }

    /* ---------- 3. Desktop-Only Mouse-Responsive 3D Hero Depth ---------- */
    const heroSection = document.getElementById('top');
    const heroCardWrap = heroSection?.querySelector<HTMLElement>(
      '.hero-stagger-card',
    );
    const desktopPointer =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia(
        '(min-width: 1024px) and (hover: hover) and (pointer: fine)',
      ).matches;

    let rafId: number | null = null;
    let targetX = 0;
    let targetY = 0;

    function applyTilt() {
      rafId = null;
      if (!heroCardWrap) return;
      heroCardWrap.style.setProperty(
        '--tilt-x',
        `${(targetX * 2.6).toFixed(2)}deg`,
      );
      heroCardWrap.style.setProperty(
        '--tilt-y',
        `${(-targetY * 2.1).toFixed(2)}deg`,
      );
      heroCardWrap.style.setProperty(
        '--shift-x',
        `${(targetX * 5).toFixed(2)}px`,
      );
      heroCardWrap.style.setProperty(
        '--shift-y',
        `${(targetY * 5).toFixed(2)}px`,
      );
    }

    function handleMouseMove(e: MouseEvent) {
      if (!heroSection) return;
      const rect = heroSection.getBoundingClientRect();
      targetX = Math.max(
        -1,
        Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2),
      );
      targetY = Math.max(
        -1,
        Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2),
      );
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyTilt);
      }
    }

    function handleMouseLeave() {
      targetX = 0;
      targetY = 0;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyTilt);
      }
    }

    if (!prefersReduced && desktopPointer && heroSection && heroCardWrap) {
      heroSection.addEventListener('mousemove', handleMouseMove, {passive: true});
      heroSection.addEventListener('mouseleave', handleMouseLeave, {
        passive: true,
      });
    }

    return () => {
      revealObserver?.disconnect();
      deckObserver?.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
      if (deckRaf !== null) window.cancelAnimationFrame(deckRaf);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleDeck);
      window.removeEventListener('resize', scheduleDeck);
      if (heroSection) {
        heroSection.removeEventListener('mousemove', handleMouseMove);
        heroSection.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [dependencyKey]);
}

export function useWhySectionMotion() {
  useEffect(() => {
    const section = document.getElementById('why');
    if (!section) return;

    const header = section.querySelector<HTMLElement>('[data-why-reveal="header"]');
    const cards = Array.from(
      section.querySelectorAll<HTMLElement>('[data-why-reveal="card"]'),
    );
    const cta = section.querySelector<HTMLElement>('[data-why-reveal="cta"]');
    const allTargets = [header, ...cards, cta].filter(
      (el): el is HTMLElement => el !== null,
    );

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markSettled = (el: HTMLElement) => {
      el.classList.add('is-why-visible', 'is-why-settled');
      el.style.animationDelay = '';
      el.style.willChange = 'auto';
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      allTargets.forEach(markSettled);
      return;
    }

    /* ---------- 1. One-shot Entrance (visible spring-settle + 90ms stagger) ---------- */
    const settleTimers: number[] = [];
    const triggerReveal = (el: HTMLElement, staggerIdx: number) => {
      if (el.classList.contains('is-why-visible')) return;
      const delayMs = staggerIdx > 0 ? staggerIdx * 90 : 0;
      el.style.animationDelay = delayMs > 0 ? `${delayMs}ms` : '';
      el.classList.add('is-why-visible');
      observer.unobserve(el);

      const t = window.setTimeout(() => {
        markSettled(el);
      }, delayMs + 720);
      settleTimers.push(t);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          const cardIdx = cards.indexOf(el);
          triggerReveal(el, cardIdx >= 0 ? cardIdx : el === cta ? 2 : 0);
        });
      },
      {threshold: 0.14, rootMargin: '0px 0px -8% 0px'},
    );

    allTargets.forEach((el) => observer.observe(el));

    // Only auto-reveal cards already scrolled PAST (anchor jumps / deep reloads)
    // so cards entering from below still play their full visible entrance.
    const revealPassedOrHash = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const isWhyHash = window.location.hash === '#why';
      allTargets.forEach((el) => {
        if (el.classList.contains('is-why-visible')) return;
        const rect = el.getBoundingClientRect();
        const scrolledPast = rect.bottom < 0;
        const jumpedToWhy = isWhyHash && rect.top < vh * 1.05;
        if (scrolledPast || jumpedToWhy) {
          const cardIdx = cards.indexOf(el);
          triggerReveal(el, cardIdx >= 0 ? cardIdx : 0);
        }
      });
    };

    revealPassedOrHash();
    window.addEventListener('hashchange', revealPassedOrHash, {passive: true});

    /* ---------- 2. Crisp Scroll-Linked Depth (±3px to ±6px via rAF) ---------- */
    let scrollRaf: number | null = null;
    const depthWeights = [3.5, 6.0, 4.0, -4.0, -6.0, -3.5];

    const applyScrollDepth = () => {
      scrollRaf = null;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const rawProgress = (vh * 0.5 - (rect.top + rect.height * 0.5)) / (vh * 0.85 + rect.height * 0.5);
      const clamped = Math.max(-1, Math.min(1, rawProgress));

      if (header) {
        header.style.setProperty('--why-depth-y', `${(clamped * 3).toFixed(2)}px`);
      }
      cards.forEach((card, idx) => {
        const maxShift = depthWeights[idx % depthWeights.length] ?? 4;
        card.style.setProperty('--why-depth-y', `${(clamped * maxShift).toFixed(2)}px`);
      });
    };

    const scheduleDepth = () => {
      if (scrollRaf === null) {
        scrollRaf = window.requestAnimationFrame(applyScrollDepth);
      }
    };

    applyScrollDepth();
    window.addEventListener('scroll', scheduleDepth, {passive: true});
    window.addEventListener('resize', scheduleDepth, {passive: true});

    /* ---------- 3. Pointer-Tracked Spotlight + Micro-Tilt (any fine pointer) ---------- */
    const hasFinePointer =
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const cleanupPointer: Array<() => void> = [];

    if (hasFinePointer) {
      cards.forEach((card) => {
        let pRaf: number | null = null;
        let nextX = 50;
        let nextY = 50;
        let tiltX = 0;
        let tiltY = 0;

        const commit = () => {
          pRaf = null;
          card.style.setProperty('--mouse-x', `${nextX.toFixed(1)}%`);
          card.style.setProperty('--mouse-y', `${nextY.toFixed(1)}%`);
          card.style.setProperty('--why-tilt-x', `${tiltX.toFixed(2)}deg`);
          card.style.setProperty('--why-tilt-y', `${tiltY.toFixed(2)}deg`);
        };

        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
          nextX = relX * 100;
          nextY = relY * 100;
          tiltX = (0.5 - relY) * 6.5; // crisp ~±3.25deg micro-tilt
          tiltY = (relX - 0.5) * 7.0; // crisp ~±3.5deg micro-tilt
          if (pRaf === null) pRaf = window.requestAnimationFrame(commit);
        };

        const onLeave = () => {
          tiltX = 0;
          tiltY = 0;
          if (pRaf === null) pRaf = window.requestAnimationFrame(commit);
        };

        card.addEventListener('pointermove', onMove, {passive: true});
        card.addEventListener('pointerleave', onLeave, {passive: true});
        cleanupPointer.push(() => {
          if (pRaf !== null) window.cancelAnimationFrame(pRaf);
          card.removeEventListener('pointermove', onMove);
          card.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    return () => {
      observer.disconnect();
      settleTimers.forEach((id) => window.clearTimeout(id));
      if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener('scroll', scheduleDepth);
      window.removeEventListener('resize', scheduleDepth);
      window.removeEventListener('hashchange', revealPassedOrHash);
      cleanupPointer.forEach((fn) => fn());
    };
  }, []);
}

export function useProcessSectionMotion() {
  useEffect(() => {
    const section = document.getElementById('process');
    if (!section) return;

    const header = section.querySelector<HTMLElement>('[data-process-reveal="header"]');
    const cards = Array.from(
      section.querySelectorAll<HTMLElement>('[data-process-reveal="card"]'),
    );
    const cta = section.querySelector<HTMLElement>('[data-process-reveal="cta"]');
    const allTargets = [header, ...cards, cta].filter(
      (el): el is HTMLElement => el !== null,
    );

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markSettled = (el: HTMLElement) => {
      el.classList.add('is-process-visible', 'is-process-settled');
      el.style.animationDelay = '';
      el.style.willChange = 'auto';
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      allTargets.forEach(markSettled);
      return;
    }

    /* ---------- 1. Staggered One-Shot Entrance + Anchor-Jump Safety ---------- */
    const settleTimers: number[] = [];
    const triggerReveal = (el: HTMLElement, staggerIdx: number) => {
      if (el.classList.contains('is-process-visible')) return;
      const delayMs = staggerIdx > 0 ? staggerIdx * 85 : 0;
      el.style.animationDelay = delayMs > 0 ? `${delayMs}ms` : '';
      el.classList.add('is-process-visible');
      observer.unobserve(el);

      const t = window.setTimeout(() => {
        markSettled(el);
      }, delayMs + 640);
      settleTimers.push(t);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          const cardIdx = cards.indexOf(el);
          const idx = cardIdx >= 0 ? cardIdx : el === cta ? 2 : 0;
          triggerReveal(el, idx);
        });
      },
      {threshold: 0.14, rootMargin: '0px 0px -8% 0px'},
    );

    allTargets.forEach((el) => observer.observe(el));

    const revealPassedOrHash = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const isProcessHash = window.location.hash === '#process';
      allTargets.forEach((el) => {
        if (el.classList.contains('is-process-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || (isProcessHash && rect.top < vh * 1.05)) {
          const cardIdx = cards.indexOf(el);
          triggerReveal(el, cardIdx >= 0 ? cardIdx : 0);
        }
      });
    };

    revealPassedOrHash();
    window.addEventListener('hashchange', revealPassedOrHash, {passive: true});

    /* ---------- 2. Cursor-Tracked Radial Spotlight (--mx, --my) ---------- */
    const hasFinePointer =
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const cleanupPointer: Array<() => void> = [];

    if (hasFinePointer) {
      cards.forEach((card) => {
        let pRaf: number | null = null;
        let mx = 50;
        let my = 50;

        const commit = () => {
          pRaf = null;
          card.style.setProperty('--mx', `${mx.toFixed(1)}%`);
          card.style.setProperty('--my', `${my.toFixed(1)}%`);
        };

        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          mx = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
          my = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
          if (pRaf === null) pRaf = window.requestAnimationFrame(commit);
        };

        card.addEventListener('pointermove', onMove, {passive: true});
        cleanupPointer.push(() => {
          if (pRaf !== null) window.cancelAnimationFrame(pRaf);
          card.removeEventListener('pointermove', onMove);
        });
      });
    }

    return () => {
      observer.disconnect();
      settleTimers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('hashchange', revealPassedOrHash);
      cleanupPointer.forEach((fn) => fn());
    };
  }, []);
}

export function useFaqSectionMotion() {
  useEffect(() => {
    const section = document.getElementById('faq');
    if (!section) return;

    const targets = Array.from(
      section.querySelectorAll<HTMLElement>('[data-faq-reveal]'),
    );
    if (targets.length === 0) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markVisible = (el: HTMLElement) => {
      el.classList.add('is-faq-visible');
      el.style.transitionDelay = '';
      el.style.willChange = 'auto';
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach(markVisible);
      return;
    }

    const timers: number[] = [];
    const trigger = (el: HTMLElement, idx: number) => {
      if (el.classList.contains('is-faq-visible')) return;
      const delayMs = idx > 0 ? Math.min(idx, 8) * 55 : 0;
      el.style.transitionDelay = delayMs > 0 ? `${delayMs}ms` : '';
      el.classList.add('is-faq-visible');
      observer.unobserve(el);

      const t = window.setTimeout(() => {
        el.style.transitionDelay = '';
        el.style.willChange = 'auto';
      }, delayMs + 560);
      timers.push(t);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          const idxAttr = Number(el.getAttribute('data-faq-index') ?? '0');
          trigger(el, Number.isFinite(idxAttr) ? idxAttr : 0);
        });
      },
      {threshold: 0.1, rootMargin: '0px 0px -6% 0px'},
    );

    targets.forEach((el) => observer.observe(el));

    const revealPassedOrHash = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const isFaqHash = window.location.hash === '#faq';
      targets.forEach((el, i) => {
        if (el.classList.contains('is-faq-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || (isFaqHash && rect.top < vh * 1.05)) {
          trigger(el, i);
        }
      });
    };

    revealPassedOrHash();
    window.addEventListener('hashchange', revealPassedOrHash, {passive: true});

    return () => {
      observer.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('hashchange', revealPassedOrHash);
    };
  }, []);
}

export function useIndustriesSectionMotion() {
  useEffect(() => {
    const section = document.getElementById('industries');
    if (!section) return;

    const header = section.querySelector<HTMLElement>('[data-industry-reveal="header"]');
    const cards = Array.from(
      section.querySelectorAll<HTMLElement>('[data-industry-reveal="card"]'),
    );
    const cta = section.querySelector<HTMLElement>('[data-industry-reveal="cta"]');
    const allTargets = [header, ...cards, cta].filter(
      (el): el is HTMLElement => el !== null,
    );

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markSettled = (el: HTMLElement) => {
      el.classList.add('is-industry-visible', 'is-industry-settled');
      el.style.animationDelay = '';
      el.style.willChange = 'auto';
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      allTargets.forEach(markSettled);
      return;
    }

    const timers: number[] = [];
    const triggerReveal = (el: HTMLElement, staggerIdx: number) => {
      if (el.classList.contains('is-industry-visible')) return;
      const delayMs = staggerIdx > 0 ? staggerIdx * 75 : 0;
      el.style.animationDelay = delayMs > 0 ? `${delayMs}ms` : '';
      el.classList.add('is-industry-visible');
      observer.unobserve(el);

      const t = window.setTimeout(() => {
        markSettled(el);
      }, delayMs + 600);
      timers.push(t);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          const cardIdx = cards.indexOf(el);
          const idx = cardIdx >= 0 ? cardIdx : el === cta ? 2 : 0;
          triggerReveal(el, idx);
        });
      },
      {threshold: 0.14, rootMargin: '0px 0px -8% 0px'},
    );

    allTargets.forEach((el) => observer.observe(el));

    const revealPassedOrHash = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const isIndustriesHash = window.location.hash === '#industries';
      allTargets.forEach((el) => {
        if (el.classList.contains('is-industry-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || (isIndustriesHash && rect.top < vh * 1.05)) {
          const cardIdx = cards.indexOf(el);
          triggerReveal(el, cardIdx >= 0 ? cardIdx : 0);
        }
      });
    };

    revealPassedOrHash();
    window.addEventListener('hashchange', revealPassedOrHash, {passive: true});

    /* Subtle pointer-tracked highlight (--ix, --iy) */
    const hasFinePointer =
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const cleanupPointer: Array<() => void> = [];
    if (hasFinePointer) {
      cards.forEach((card) => {
        let pRaf: number | null = null;
        let ix = 50;
        let iy = 50;

        const commit = () => {
          pRaf = null;
          card.style.setProperty('--ix', `${ix.toFixed(1)}%`);
          card.style.setProperty('--iy', `${iy.toFixed(1)}%`);
        };

        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          ix = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
          iy = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
          if (pRaf === null) pRaf = window.requestAnimationFrame(commit);
        };

        card.addEventListener('pointermove', onMove, {passive: true});
        cleanupPointer.push(() => {
          if (pRaf !== null) window.cancelAnimationFrame(pRaf);
          card.removeEventListener('pointermove', onMove);
        });
      });
    }

    return () => {
      observer.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('hashchange', revealPassedOrHash);
      cleanupPointer.forEach((fn) => fn());
    };
  }, []);
}

export function useServicesSectionMotion() {
  useEffect(() => {
    const section = document.getElementById('services');
    if (!section) return;

    const headerWrap = section.querySelector<HTMLElement>('[data-services-header]');
    const headerItems = headerWrap
      ? Array.from(headerWrap.querySelectorAll<HTMLElement>('[data-services-header-item]'))
      : [];
    const cards = Array.from(
      section.querySelectorAll<HTMLElement>('[data-service-reveal="card"]'),
    );
    const cta = section.querySelector<HTMLElement>('[data-service-reveal="cta"]');
    const allTargets = [...cards, cta].filter(
      (el): el is HTMLElement => el !== null,
    );

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markHeaderSettled = () => {
      headerItems.forEach((item) => {
        item.classList.add('is-services-header-visible', 'is-services-header-settled');
        item.style.animationDelay = '';
        item.style.willChange = 'auto';
      });
    };

    const markSettled = (el: HTMLElement) => {
      el.classList.add('is-service-visible', 'is-service-settled');
      el.style.animationDelay = '';
      el.style.willChange = 'auto';
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      markHeaderSettled();
      allTargets.forEach(markSettled);
      return;
    }

    const timers: number[] = [];
    let headerRevealed = false;

    const triggerHeaderReveal = () => {
      if (headerRevealed || !headerWrap) return;
      headerRevealed = true;
      observer.unobserve(headerWrap);

      let maxDelay = 0;
      headerItems.forEach((item, i) => {
        const delayMs = i * 70;
        if (delayMs > maxDelay) maxDelay = delayMs;
        item.style.animationDelay = delayMs > 0 ? `${delayMs}ms` : '';
        item.classList.add('is-services-header-visible');
      });

      const t = window.setTimeout(() => {
        markHeaderSettled();
      }, maxDelay + 580);
      timers.push(t);
    };

    const triggerReveal = (el: HTMLElement, staggerIdx: number) => {
      if (el.classList.contains('is-service-visible')) return;
      const delayMs = staggerIdx > 0 ? Math.min(staggerIdx, 6) * 65 : 0;
      el.style.animationDelay = delayMs > 0 ? `${delayMs}ms` : '';
      el.classList.add('is-service-visible');
      observer.unobserve(el);

      const t = window.setTimeout(() => {
        markSettled(el);
      }, delayMs + 600);
      timers.push(t);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          if (el === headerWrap) {
            triggerHeaderReveal();
            return;
          }
          const cardIdx = cards.indexOf(el);
          const idx = cardIdx >= 0 ? cardIdx : el === cta ? 2 : 0;
          triggerReveal(el, idx);
        });
      },
      {threshold: 0.12, rootMargin: '0px 0px -8% 0px'},
    );

    if (headerWrap) observer.observe(headerWrap);
    allTargets.forEach((el) => observer.observe(el));

    const revealPassedOrHash = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const isServicesHash =
        window.location.hash === '#services' ||
        window.location.hash === '#services-title';

      if (headerWrap && !headerRevealed) {
        const hRect = headerWrap.getBoundingClientRect();
        if (hRect.bottom < 0 || (isServicesHash && hRect.top < vh * 1.05)) {
          triggerHeaderReveal();
        }
      }

      allTargets.forEach((el) => {
        if (el.classList.contains('is-service-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || (isServicesHash && rect.top < vh * 1.05)) {
          const cardIdx = cards.indexOf(el);
          triggerReveal(el, cardIdx >= 0 ? cardIdx : 0);
        }
      });
    };

    revealPassedOrHash();
    window.addEventListener('hashchange', revealPassedOrHash, {passive: true});

    /* Subtle scroll-linked depth (±3.5px via rAF) on Services header */
    let headerScrollRaf: number | null = null;
    const applyHeaderDepth = () => {
      headerScrollRaf = null;
      if (!headerWrap) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const raw = (vh * 0.5 - (rect.top + rect.height * 0.5)) / (vh * 0.85 + rect.height * 0.5);
      const clamped = Math.max(-1, Math.min(1, raw));
      headerWrap.style.setProperty(
        '--services-header-depth-y',
        `${(clamped * 3.5).toFixed(2)}px`,
      );
    };

    const scheduleHeaderDepth = () => {
      if (headerScrollRaf === null) {
        headerScrollRaf = window.requestAnimationFrame(applyHeaderDepth);
      }
    };

    if (headerWrap) {
      applyHeaderDepth();
      window.addEventListener('scroll', scheduleHeaderDepth, {passive: true});
      window.addEventListener('resize', scheduleHeaderDepth, {passive: true});
    }

    /* Subtle pointer-tracked spotlight (--sx, --sy) */
    const hasFinePointer =
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const cleanupPointer: Array<() => void> = [];
    if (hasFinePointer) {
      cards.forEach((card) => {
        let pRaf: number | null = null;
        let sx = 50;
        let sy = 50;

        const commit = () => {
          pRaf = null;
          card.style.setProperty('--sx', `${sx.toFixed(1)}%`);
          card.style.setProperty('--sy', `${sy.toFixed(1)}%`);
        };

        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          sx = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
          sy = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
          if (pRaf === null) pRaf = window.requestAnimationFrame(commit);
        };

        card.addEventListener('pointermove', onMove, {passive: true});
        cleanupPointer.push(() => {
          if (pRaf !== null) window.cancelAnimationFrame(pRaf);
          card.removeEventListener('pointermove', onMove);
        });
      });
    }

    return () => {
      observer.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
      if (headerScrollRaf !== null) window.cancelAnimationFrame(headerScrollRaf);
      window.removeEventListener('scroll', scheduleHeaderDepth);
      window.removeEventListener('resize', scheduleHeaderDepth);
      window.removeEventListener('hashchange', revealPassedOrHash);
      cleanupPointer.forEach((fn) => fn());
    };
  }, []);
}

export function useToolkitSectionMotion() {
  useEffect(() => {
    const section = document.getElementById('technologies');
    if (!section) return;

    const header = section.querySelector<HTMLElement>('[data-toolkit-reveal="header"]');
    const groups = Array.from(
      section.querySelectorAll<HTMLElement>('[data-toolkit-reveal="group"]'),
    );
    const allTargets = header ? [header, ...groups] : groups;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markSettled = (el: HTMLElement) => {
      el.classList.add('is-toolkit-visible', 'is-toolkit-settled');
      el.style.animationDelay = '';
      el.style.willChange = 'auto';
      const items = el.querySelectorAll<HTMLElement>('[data-toolkit-item]');
      items.forEach((item) => {
        item.classList.add('is-toolkit-item-visible', 'is-toolkit-item-settled');
        item.style.animationDelay = '';
        item.style.willChange = 'auto';
      });
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      allTargets.forEach(markSettled);
      return;
    }

    const timers: number[] = [];
    const triggerReveal = (el: HTMLElement, groupIdx: number) => {
      if (el.classList.contains('is-toolkit-visible')) return;
      const groupDelayMs = groupIdx > 0 ? groupIdx * 70 : 0;
      el.style.animationDelay = groupDelayMs > 0 ? `${groupDelayMs}ms` : '';
      el.classList.add('is-toolkit-visible');
      observer.unobserve(el);

      const items = Array.from(
        el.querySelectorAll<HTMLElement>('[data-toolkit-item]'),
      );
      let maxItemDelayMs = 0;
      items.forEach((item, i) => {
        const itemDelayMs = groupDelayMs + Math.min(i * 50, 250);
        if (itemDelayMs > maxItemDelayMs) maxItemDelayMs = itemDelayMs;
        item.style.animationDelay = itemDelayMs > 0 ? `${itemDelayMs}ms` : '';
        item.classList.add('is-toolkit-item-visible');
      });

      const t = window.setTimeout(() => {
        markSettled(el);
      }, Math.max(groupDelayMs, maxItemDelayMs) + 560);
      timers.push(t);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          const groupIdx = groups.indexOf(el);
          triggerReveal(el, groupIdx >= 0 ? groupIdx : 0);
        });
      },
      {threshold: 0.14, rootMargin: '0px 0px -8% 0px'},
    );

    allTargets.forEach((el) => observer.observe(el));

    const revealPassedOrHash = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const isToolkitHash =
        window.location.hash === '#technologies' ||
        window.location.hash === '#tech-title';
      allTargets.forEach((el) => {
        if (el.classList.contains('is-toolkit-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || (isToolkitHash && rect.top < vh * 1.05)) {
          const groupIdx = groups.indexOf(el);
          triggerReveal(el, groupIdx >= 0 ? groupIdx : 0);
        }
      });
    };

    revealPassedOrHash();
    window.addEventListener('hashchange', revealPassedOrHash, {passive: true});

    return () => {
      observer.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('hashchange', revealPassedOrHash);
    };
  }, []);
}

export function useAboutSectionMotion() {
  useEffect(() => {
    const section = document.getElementById('about');
    if (!section) return;

    const copy = section.querySelector<HTMLElement>('[data-about-reveal="copy"]');
    const facts = Array.from(
      section.querySelectorAll<HTMLElement>('[data-about-reveal="fact"]'),
    );
    const allTargets = copy ? [copy, ...facts] : facts;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markSettled = (el: HTMLElement) => {
      el.classList.add('is-about-visible', 'is-about-settled');
      el.style.animationDelay = '';
      el.style.willChange = 'auto';
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      allTargets.forEach(markSettled);
      return;
    }

    const timers: number[] = [];
    const triggerReveal = (el: HTMLElement, staggerIdx: number) => {
      if (el.classList.contains('is-about-visible')) return;
      const delayMs = staggerIdx > 0 ? staggerIdx * 80 : 0;
      el.style.animationDelay = delayMs > 0 ? `${delayMs}ms` : '';
      el.classList.add('is-about-visible');
      observer.unobserve(el);

      const t = window.setTimeout(() => {
        markSettled(el);
      }, delayMs + 580);
      timers.push(t);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          const factIdx = facts.indexOf(el);
          triggerReveal(el, factIdx >= 0 ? factIdx : 0);
        });
      },
      {threshold: 0.14, rootMargin: '0px 0px -8% 0px'},
    );

    allTargets.forEach((el) => observer.observe(el));

    const revealPassedOrHash = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const isAboutHash =
        window.location.hash === '#about' ||
        window.location.hash === '#about-title';
      allTargets.forEach((el) => {
        if (el.classList.contains('is-about-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || (isAboutHash && rect.top < vh * 1.05)) {
          const factIdx = facts.indexOf(el);
          triggerReveal(el, factIdx >= 0 ? factIdx : 0);
        }
      });
    };

    revealPassedOrHash();
    window.addEventListener('hashchange', revealPassedOrHash, {passive: true});

    /* ---------- Subtle Scroll-Linked Depth (±3.5px to ±5.5px via rAF) ---------- */
    let scrollRaf: number | null = null;
    const depthWeights = [3.5, 5.5, -3.5];

    const applyScrollDepth = () => {
      scrollRaf = null;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const raw = (vh * 0.5 - (rect.top + rect.height * 0.5)) / (vh * 0.85 + rect.height * 0.5);
      const clamped = Math.max(-1, Math.min(1, raw));
      facts.forEach((card, idx) => {
        const shift = depthWeights[idx % depthWeights.length] ?? 3.5;
        card.style.setProperty('--about-depth-y', `${(clamped * shift).toFixed(2)}px`);
      });
    };

    const scheduleDepth = () => {
      if (scrollRaf === null) {
        scrollRaf = window.requestAnimationFrame(applyScrollDepth);
      }
    };

    applyScrollDepth();
    window.addEventListener('scroll', scheduleDepth, {passive: true});
    window.addEventListener('resize', scheduleDepth, {passive: true});

    /* ---------- Cursor-Tracked Radial Spotlight (--mx, --my) ---------- */
    const hasFinePointer =
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const cleanupPointer: Array<() => void> = [];
    if (hasFinePointer) {
      facts.forEach((card) => {
        let pRaf: number | null = null;
        let mx = 50;
        let my = 50;

        const commit = () => {
          pRaf = null;
          card.style.setProperty('--mx', `${mx.toFixed(1)}%`);
          card.style.setProperty('--my', `${my.toFixed(1)}%`);
        };

        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          mx = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
          my = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
          if (pRaf === null) pRaf = window.requestAnimationFrame(commit);
        };

        card.addEventListener('pointermove', onMove, {passive: true});
        cleanupPointer.push(() => {
          if (pRaf !== null) window.cancelAnimationFrame(pRaf);
          card.removeEventListener('pointermove', onMove);
        });
      });
    }

    return () => {
      observer.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
      if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener('scroll', scheduleDepth);
      window.removeEventListener('resize', scheduleDepth);
      window.removeEventListener('hashchange', revealPassedOrHash);
      cleanupPointer.forEach((fn) => fn());
    };
  }, []);
}

export function useDelugeCardMotion() {
  useEffect(() => {
    const hero = document.getElementById('top');
    const card = hero?.querySelector<HTMLElement>('[data-deluge-card]');
    if (!hero || !card) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markSettled = () => {
      card.classList.add('is-deluge-visible', 'is-deluge-settled');
      card.style.animationDelay = '';
      card.style.willChange = 'auto';
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      markSettled();
      return;
    }

    /* ---------- 1. One-shot Entrance + Anchor-Jump Safety ---------- */
    let settleTimer: number | null = null;
    const triggerReveal = () => {
      if (card.classList.contains('is-deluge-visible')) return;
      card.style.animationDelay = '120ms';
      card.classList.add('is-deluge-visible');
      observer.unobserve(card);

      settleTimer = window.setTimeout(() => {
        markSettled();
      }, 760);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          triggerReveal();
        });
      },
      {threshold: 0.12, rootMargin: '0px 0px -6% 0px'},
    );

    observer.observe(card);

    const revealPassedOrHash = () => {
      if (card.classList.contains('is-deluge-visible')) return;
      const rect = card.getBoundingClientRect();
      const hasHash = Boolean(window.location.hash && window.location.hash !== '#top');
      if (rect.bottom < 0 || hasHash) {
        markSettled();
        observer.unobserve(card);
      }
    };

    revealPassedOrHash();
    window.addEventListener('hashchange', revealPassedOrHash, {passive: true});

    /* ---------- 2. Subtle Scroll-Linked Depth (±5px via rAF) ---------- */
    let scrollRaf: number | null = null;
    const applyScrollDepth = () => {
      scrollRaf = null;
      const rect = hero.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const raw = (vh * 0.5 - (rect.top + rect.height * 0.5)) / (vh * 0.85 + rect.height * 0.5);
      const clamped = Math.max(-1, Math.min(1, raw));
      card.style.setProperty('--deluge-depth-y', `${(clamped * 5).toFixed(2)}px`);
    };

    const scheduleDepth = () => {
      if (scrollRaf === null) {
        scrollRaf = window.requestAnimationFrame(applyScrollDepth);
      }
    };

    applyScrollDepth();
    window.addEventListener('scroll', scheduleDepth, {passive: true});
    window.addEventListener('resize', scheduleDepth, {passive: true});

    /* ---------- 3. Cursor-Tracked Radial Spotlight (--mx, --my) + Gentle Tilt ---------- */
    const hasFinePointer =
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let pRaf: number | null = null;
    let mx = 50;
    let my = 50;
    let tiltX = 0;
    let tiltY = 0;

    const commitPointer = () => {
      pRaf = null;
      card.style.setProperty('--mx', `${mx.toFixed(1)}%`);
      card.style.setProperty('--my', `${my.toFixed(1)}%`);
      card.style.setProperty('--deluge-tilt-x', `${tiltX.toFixed(2)}deg`);
      card.style.setProperty('--deluge-tilt-y', `${tiltY.toFixed(2)}deg`);
    };

    const onMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      mx = relX * 100;
      my = relY * 100;
      tiltX = (0.5 - relY) * 4.5;
      tiltY = (relX - 0.5) * 4.5;
      if (pRaf === null) pRaf = window.requestAnimationFrame(commitPointer);
    };

    const onLeave = () => {
      tiltX = 0;
      tiltY = 0;
      if (pRaf === null) pRaf = window.requestAnimationFrame(commitPointer);
    };

    if (hasFinePointer) {
      card.addEventListener('pointermove', onMove, {passive: true});
      card.addEventListener('pointerleave', onLeave, {passive: true});
    }

    return () => {
      observer.disconnect();
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf);
      if (pRaf !== null) window.cancelAnimationFrame(pRaf);
      window.removeEventListener('scroll', scheduleDepth);
      window.removeEventListener('resize', scheduleDepth);
      window.removeEventListener('hashchange', revealPassedOrHash);
      if (hasFinePointer) {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
      }
    };
  }, []);
}

export function useSolutionsHeaderMotion() {
  useEffect(() => {
    const section = document.getElementById('solutions');
    if (!section) return;

    const headerWrap = section.querySelector<HTMLElement>('[data-solutions-header]');
    const headerItems = headerWrap
      ? Array.from(
          headerWrap.querySelectorAll<HTMLElement>('[data-solutions-header-item]'),
        )
      : [];
    const cards = Array.from(
      section.querySelectorAll<HTMLElement>('[data-solution-reveal="card"]'),
    );
    const cta = section.querySelector<HTMLElement>('[data-solution-reveal="cta"]');
    const contentTargets = [...cards, cta].filter(
      (el): el is HTMLElement => el !== null,
    );

    if (!headerWrap && contentTargets.length === 0) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markHeaderSettled = () => {
      headerItems.forEach((item) => {
        item.classList.add('is-solutions-header-visible', 'is-solutions-header-settled');
        item.style.animationDelay = '';
        item.style.willChange = 'auto';
      });
    };

    const markContentSettled = (el: HTMLElement) => {
      el.classList.add('is-solution-visible', 'is-solution-settled');
      el.style.animationDelay = '';
      el.style.willChange = 'auto';
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      markHeaderSettled();
      contentTargets.forEach(markContentSettled);
      return;
    }

    const settleTimers: number[] = [];

    /* ---------- 1. Solutions Header Reveal (unchanged) ---------- */
    let headerRevealed = false;
    const triggerHeaderReveal = () => {
      if (headerRevealed || !headerWrap) return;
      headerRevealed = true;
      headerObserver?.unobserve(headerWrap);

      let maxDelay = 0;
      headerItems.forEach((item, i) => {
        const delayMs = i * 80;
        if (delayMs > maxDelay) maxDelay = delayMs;
        item.style.animationDelay = delayMs > 0 ? `${delayMs}ms` : '';
        item.classList.add('is-solutions-header-visible');
      });

      settleTimers.push(
        window.setTimeout(() => {
          markHeaderSettled();
        }, maxDelay + 660),
      );
    };

    const headerObserver = headerWrap
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              triggerHeaderReveal();
            });
          },
          {threshold: 0.35, rootMargin: '0px 0px -12% 0px'},
        )
      : null;

    if (headerWrap && headerObserver) {
      headerObserver.observe(headerWrap);
    }

    /* ---------- 2. Solutions Cards & CTA Staggered Reveal ---------- */
    const triggerContentReveal = (el: HTMLElement, staggerIdx: number) => {
      if (el.classList.contains('is-solution-visible')) return;
      const delayMs = staggerIdx > 0 ? staggerIdx * 75 : 0;
      el.style.animationDelay = delayMs > 0 ? `${delayMs}ms` : '';
      el.classList.add('is-solution-visible');
      cardObserver.unobserve(el);

      settleTimers.push(
        window.setTimeout(() => {
          markContentSettled(el);
        }, delayMs + 660),
      );
    };

    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          const cardIdx = cards.indexOf(el);
          triggerContentReveal(el, cardIdx >= 0 ? cardIdx : el === cta ? 2 : 0);
        });
      },
      {threshold: 0.14, rootMargin: '0px 0px -8% 0px'},
    );

    contentTargets.forEach((el) => cardObserver.observe(el));

    /* ---------- Anchor-Jump & Deep-Reload Safety ---------- */
    const revealPassedOrHash = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const isSolutionsHash =
        window.location.hash === '#solutions' ||
        window.location.hash === '#solutions-title';

      if (!headerRevealed && headerWrap) {
        const rect = headerWrap.getBoundingClientRect();
        if (rect.bottom < 0 || (isSolutionsHash && rect.top < vh * 1.05)) {
          triggerHeaderReveal();
        }
      }

      contentTargets.forEach((el) => {
        if (el.classList.contains('is-solution-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || (isSolutionsHash && rect.top < vh * 1.05)) {
          const cardIdx = cards.indexOf(el);
          triggerContentReveal(el, cardIdx >= 0 ? cardIdx : 0);
        }
      });
    };

    revealPassedOrHash();
    window.addEventListener('hashchange', revealPassedOrHash, {passive: true});

    /* ---------- 3. Subtle Scroll-Linked Depth (±3.5px to ±5.5px via rAF) ---------- */
    let scrollRaf: number | null = null;
    const depthWeights = [3.5, 5.5, 4.0, -4.0, -5.5, -3.5];

    const applyDepth = () => {
      scrollRaf = null;
      const vh = window.innerHeight || 1;

      if (headerWrap) {
        const headerRect = headerWrap.getBoundingClientRect();
        const headerRaw =
          (vh * 0.5 - (headerRect.top + headerRect.height * 0.5)) / (vh * 0.65);
        const headerClamped = Math.max(-1, Math.min(1, headerRaw));
        headerWrap.style.setProperty(
          '--solutions-header-depth-y',
          `${(headerClamped * 6).toFixed(2)}px`,
        );
      }

      if (cards.length > 0) {
        const sectionRect = section.getBoundingClientRect();
        const rawProgress =
          (vh * 0.5 - (sectionRect.top + sectionRect.height * 0.5)) /
          (vh * 0.85 + sectionRect.height * 0.5);
        const clamped = Math.max(-1, Math.min(1, rawProgress));
        cards.forEach((card, idx) => {
          const maxShift = depthWeights[idx % depthWeights.length] ?? 4;
          card.style.setProperty(
            '--solution-depth-y',
            `${(clamped * maxShift).toFixed(2)}px`,
          );
        });
      }
    };

    const scheduleDepth = () => {
      if (scrollRaf === null) {
        scrollRaf = window.requestAnimationFrame(applyDepth);
      }
    };

    applyDepth();
    window.addEventListener('scroll', scheduleDepth, {passive: true});
    window.addEventListener('resize', scheduleDepth, {passive: true});

    /* ---------- 4. Cursor-Tracked Radial Spotlight (--mx, --my) ---------- */
    const hasFinePointer =
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const cleanupPointer: Array<() => void> = [];

    if (hasFinePointer) {
      cards.forEach((card) => {
        let pRaf: number | null = null;
        let nextX = 50;
        let nextY = 50;

        const commit = () => {
          pRaf = null;
          card.style.setProperty('--mx', `${nextX.toFixed(1)}%`);
          card.style.setProperty('--my', `${nextY.toFixed(1)}%`);
        };

        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
          nextX = relX * 100;
          nextY = relY * 100;
          if (pRaf === null) pRaf = window.requestAnimationFrame(commit);
        };

        card.addEventListener('pointermove', onMove, {passive: true});
        cleanupPointer.push(() => {
          if (pRaf !== null) window.cancelAnimationFrame(pRaf);
          card.removeEventListener('pointermove', onMove);
        });
      });
    }

    return () => {
      headerObserver?.disconnect();
      cardObserver.disconnect();
      settleTimers.forEach((id) => window.clearTimeout(id));
      if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener('scroll', scheduleDepth);
      window.removeEventListener('resize', scheduleDepth);
      window.removeEventListener('hashchange', revealPassedOrHash);
      cleanupPointer.forEach((fn) => fn());
    };
  }, []);
}
