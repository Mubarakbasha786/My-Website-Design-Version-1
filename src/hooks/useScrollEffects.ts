import {useEffect, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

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

    /* ---------- 2. GSAP ScrollTrigger Stacked Section Depth ---------- */
    let gsapCtx: gsap.Context | null = null;

    if (!prefersReduced && dependencyKey === 'home') {
      const mm = gsap.matchMedia();
      gsapCtx = gsap.context(() => {
        // Desktop: rich layered deck depth with smooth scrubbed reverse scroll
        mm.add('(min-width: 1024px)', () => {
          const sections = Array.from(
            document.querySelectorAll<HTMLElement>('.stack-section'),
          );

          sections.forEach((sec, idx) => {
            const inner = sec.querySelector<HTMLElement>('.stack-inner');
            if (!inner) return;

            // Incoming section rises subtly into foreground
            if (idx > 0) {
              gsap.fromTo(
                sec,
                {y: 26},
                {
                  y: 0,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: sec,
                    start: 'top bottom',
                    end: 'top 55%',
                    scrub: 0.55,
                  },
                },
              );
            }

            // Outgoing section recedes gently behind the next stacked layer (zero pinning!)
            if (idx < sections.length - 1) {
              const nextSec = sections[idx + 1];
              gsap.to(inner, {
                scale: 0.978,
                y: -24,
                opacity: 0.92,
                ease: 'none',
                scrollTrigger: {
                  trigger: nextSec,
                  start: 'top bottom',
                  end: 'top 20%',
                  scrub: 0.6,
                },
              });
            }
          });
        });

        // Tablet: lighter depth shift
        mm.add('(min-width: 768px) and (max-width: 1023px)', () => {
          const sections = Array.from(
            document.querySelectorAll<HTMLElement>('.stack-section'),
          );
          sections.forEach((sec, idx) => {
            const inner = sec.querySelector<HTMLElement>('.stack-inner');
            if (!inner || idx >= sections.length - 1) return;
            gsap.to(inner, {
              scale: 0.99,
              y: -12,
              ease: 'none',
              scrollTrigger: {
                trigger: sections[idx + 1],
                start: 'top bottom',
                end: 'top 30%',
                scrub: 0.5,
              },
            });
          });
        });
      });

      window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 200);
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
      timers.forEach((id) => window.clearTimeout(id));
      gsapCtx?.revert();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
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

    const header = section.querySelector<HTMLElement>('[data-service-reveal="header"]');
    const cards = Array.from(
      section.querySelectorAll<HTMLElement>('[data-service-reveal="card"]'),
    );
    const cta = section.querySelector<HTMLElement>('[data-service-reveal="cta"]');
    const allTargets = [header, ...cards, cta].filter(
      (el): el is HTMLElement => el !== null,
    );

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const markSettled = (el: HTMLElement) => {
      el.classList.add('is-service-visible', 'is-service-settled');
      el.style.animationDelay = '';
      el.style.willChange = 'auto';
    };

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      allTargets.forEach(markSettled);
      return;
    }

    const timers: number[] = [];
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
          const cardIdx = cards.indexOf(el);
          const idx = cardIdx >= 0 ? cardIdx : el === cta ? 2 : 0;
          triggerReveal(el, idx);
        });
      },
      {threshold: 0.12, rootMargin: '0px 0px -8% 0px'},
    );

    allTargets.forEach((el) => observer.observe(el));

    const revealPassedOrHash = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const isServicesHash = window.location.hash === '#services';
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
          triggerReveal(el, factIdx >= 0 ? factIdx + 1 : 0);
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
          triggerReveal(el, factIdx >= 0 ? factIdx + 1 : 0);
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


