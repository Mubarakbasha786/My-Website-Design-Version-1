import {useCallback, useEffect, useRef, useState} from 'react';
import {CONTACT_INFO} from '../data/siteContent';

type IntroPhase = 'playing' | 'exiting' | 'done';

const TOTAL_HOLD_MS = 2650;
const EXIT_DURATION_MS = 600;

interface Star {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  speed: number;
  phase: number;
  hue: 'white' | 'blue' | 'violet';
}

interface Streak {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
  color: string;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function SynqoraNeonIntro() {
  const [phase, setPhase] = useState<IntroPhase>(() =>
    prefersReducedMotion() ? 'done' : 'playing',
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const holdTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const phaseRef = useRef<IntroPhase>(phase);

  phaseRef.current = phase;

  const dismiss = useCallback((instant = false) => {
    if (phaseRef.current === 'done') return;

    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    if (instant || prefersReducedMotion()) {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      setPhase('done');
      return;
    }

    if (phaseRef.current === 'exiting') return;
    setPhase('exiting');

    exitTimerRef.current = window.setTimeout(() => {
      setPhase('done');
      exitTimerRef.current = null;
    }, EXIT_DURATION_MS);
  }, []);

  // Lightweight 60fps Canvas2D starfield, perspective grid, data streaks & horizon city lights
  useEffect(() => {
    if (phase === 'done') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    const startTime = performance.now();

    const stars: Star[] = Array.from({length: 92}, (_, i) => {
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((seed * 7) % 233280) / 233280;
      const r3 = ((seed * 13) % 233280) / 233280;
      return {
        x: r1,
        y: r2 * 0.86,
        r: 0.6 + r3 * 1.4,
        baseAlpha: 0.25 + r3 * 0.65,
        speed: 0.002 + r1 * 0.003,
        phase: r2 * Math.PI * 2,
        hue: r3 > 0.78 ? 'violet' : r3 > 0.42 ? 'blue' : 'white',
      };
    });

    const streaks: Streak[] = Array.from({length: 18}, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const spread = ((i * 37) % 100) / 100;
      return {
        x: 0.5 + side * (0.08 + spread * 0.4),
        y: 0.25 + spread * 0.55,
        vx: side * (0.0005 + spread * 0.0009),
        vy: -0.00018 + (spread - 0.5) * 0.0004,
        len: 26 + spread * 62,
        alpha: 0.28 + spread * 0.5,
        color: i % 3 === 0 ? '#7C3AED' : '#3B82F6',
      };
    });

    // City-light shimmer points distributed along the curved Earth limb
    const cityDots = Array.from({length: 68}, (_, i) => {
      const angleOffset = ((i / 67) * 2 - 1) * 0.56;
      const depth = ((i * 53) % 100) / 100;
      return {
        angleOffset,
        depth,
        size: 0.8 + depth * 1.5,
        phase: i * 1.37,
        warm: i % 5 === 0,
      };
    });

    function resize() {
      if (!canvas || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, {passive: true});

    function drawFrame(now: number) {
      if (!ctx) return;
      const elapsed = now - startTime;
      const t = Math.min(elapsed / 1000, 5);

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle deep midnight cosmos base gradient
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.58,
        width * 0.04,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78,
      );
      bg.addColorStop(0, '#041236');
      bg.addColorStop(0.52, '#01071B');
      bg.addColorStop(1, '#000208');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // 2. Twinkling starfield
      for (const s of stars) {
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * s.speed + s.phase);
        const alpha = s.baseAlpha * twinkle * Math.min(t / 0.55, 1);
        ctx.fillStyle =
          s.hue === 'violet'
            ? `rgba(167, 139, 250, ${alpha})`
            : s.hue === 'blue'
              ? `rgba(96, 165, 250, ${alpha})`
              : `rgba(241, 245, 249, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Opening perspective cyber-grid fading gracefully as the Earth limb rises
      const gridAlpha = Math.max(0, 0.28 * (1 - Math.max(0, t - 0.55) / 0.95));
      if (gridAlpha > 0.005) {
        const horizonY = height * 0.72;
        const vpX = width * 0.5;
        ctx.strokeStyle = `rgba(59, 130, 246, ${gridAlpha})`;
        ctx.lineWidth = 1;

        for (let i = -8; i <= 8; i++) {
          ctx.beginPath();
          ctx.moveTo(vpX + i * 28, horizonY);
          ctx.lineTo(vpX + i * width * 0.14, height + 20);
          ctx.stroke();
        }

        const drift = (elapsed * 0.045) % 36;
        for (let j = 0; j < 7; j++) {
          const yNorm = Math.pow((j * 36 + drift) / (7 * 36), 1.65);
          const yPos = horizonY + yNorm * (height - horizonY + 12);
          ctx.beginPath();
          ctx.moveTo(0, yPos);
          ctx.lineTo(width, yPos);
          ctx.stroke();
        }
      }

      // 4. Streaming neon blue/violet motion streaks fading cleanly into the reveal
      const streakFade = Math.max(0, 1 - Math.max(0, t - 0.85) / 0.85);
      if (streakFade > 0.01) {
        ctx.lineWidth = 1.5;
        for (const st of streaks) {
          const px = (st.x + st.vx * elapsed) * width;
          const py = (st.y + st.vy * elapsed) * height;
          const dir = st.vx >= 0 ? 1 : -1;
          const grad = ctx.createLinearGradient(px - dir * st.len, py, px, py);
          grad.addColorStop(0, 'rgba(37, 99, 235, 0)');
          grad.addColorStop(1, st.color);
          ctx.globalAlpha = st.alpha * streakFade;
          ctx.strokeStyle = grad;
          ctx.beginPath();
          ctx.moveTo(px - dir * st.len, py);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // 5. Curved glowing planetary horizon arc + city lights rising into view
      const riseProgress = Math.min(1, t / 1.15);
      const easeRise = 1 - Math.pow(1 - riseProgress, 3);
      const radius = Math.max(width * 0.92, 920);
      const arcCenterX = width * 0.5;
      const apexTargetY = height * 0.74;
      const apexStartY = height * 0.92;
      const currentApexY = apexStartY + (apexTargetY - apexStartY) * easeRise;
      const arcCenterY = currentApexY + radius;

      // Soft planetary body silhouette
      const planetGrad = ctx.createRadialGradient(
        arcCenterX,
        arcCenterY - radius * 0.04,
        radius * 0.92,
        arcCenterX,
        arcCenterY,
        radius,
      );
      planetGrad.addColorStop(0, '#010514');
      planetGrad.addColorStop(0.84, '#03123A');
      planetGrad.addColorStop(1, '#1D4ED8');
      ctx.fillStyle = planetGrad;
      ctx.beginPath();
      ctx.arc(arcCenterX, arcCenterY, radius, Math.PI * 1.15, Math.PI * 1.85);
      ctx.lineTo(width + 40, height + 40);
      ctx.lineTo(-40, height + 40);
      ctx.closePath();
      ctx.fill();

      // Atmospheric electric blue → violet outer rim glow
      ctx.save();
      ctx.shadowColor = '#3B82F6';
      ctx.shadowBlur = 32;
      const rimGrad = ctx.createLinearGradient(width * 0.12, 0, width * 0.88, 0);
      rimGrad.addColorStop(0, 'rgba(37, 99, 235, 0)');
      rimGrad.addColorStop(0.28, 'rgba(59, 130, 246, 0.85)');
      rimGrad.addColorStop(0.5, '#E0F2FE');
      rimGrad.addColorStop(0.72, 'rgba(139, 92, 246, 0.85)');
      rimGrad.addColorStop(1, 'rgba(124, 58, 237, 0)');
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(arcCenterX, arcCenterY, radius, Math.PI * 1.25, Math.PI * 1.75);
      ctx.stroke();
      ctx.restore();

      // City-light shimmer cluster along the curved limb
      const cityAlpha = Math.max(0, Math.min(1, (t - 0.55) / 0.85));
      if (cityAlpha > 0.01) {
        for (const d of cityDots) {
          const angle = Math.PI * 1.5 + d.angleOffset * 0.52;
          const rOffset = radius - 6 - d.depth * Math.min(width * 0.08, 72);
          const dx = arcCenterX + Math.cos(angle) * rOffset;
          const dy = arcCenterY + Math.sin(angle) * rOffset;
          if (dy > height + 10) continue;
          const pulse = 0.55 + 0.45 * Math.sin(elapsed * 0.004 + d.phase);
          const alpha = cityAlpha * pulse * (0.28 + (1 - Math.abs(d.angleOffset)) * 0.62);
          ctx.fillStyle = d.warm
            ? `rgba(253, 230, 138, ${alpha * 0.72})`
            : `rgba(147, 197, 253, ${alpha})`;
          ctx.beginPath();
          ctx.arc(dx, dy, d.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Apex horizon lens flare core
      const flareScale = 0.88 + 0.14 * Math.sin(elapsed * 0.005);
      const flareW = Math.min(width * 0.42, 420) * flareScale;
      const flareGrad = ctx.createRadialGradient(
        arcCenterX,
        currentApexY,
        0,
        arcCenterX,
        currentApexY,
        flareW * 0.34,
      );
      flareGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      flareGrad.addColorStop(0.18, 'rgba(96, 165, 250, 0.65)');
      flareGrad.addColorStop(0.55, 'rgba(124, 58, 237, 0.22)');
      flareGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
      ctx.fillStyle = flareGrad;
      ctx.beginPath();
      ctx.ellipse(arcCenterX, currentApexY, flareW * 0.42, 34, 0, 0, Math.PI * 2);
      ctx.fill();

      rafId = window.requestAnimationFrame(drawFrame);
    }

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [phase]);

  // Sequence timer + Escape + reduced-motion change listeners
  useEffect(() => {
    if (phase === 'done') return;

    holdTimerRef.current = window.setTimeout(() => {
      dismiss(false);
    }, TOTAL_HOLD_MS);

    const safetyTimer = window.setTimeout(() => {
      dismiss(true);
    }, TOTAL_HOLD_MS + EXIT_DURATION_MS + 600);

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        dismiss(false);
      }
    }

    const mq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    function handleReducedChange(e: MediaQueryListEvent) {
      if (e.matches) dismiss(true);
    }

    document.addEventListener('keydown', handleKeyDown);
    mq?.addEventListener?.('change', handleReducedChange);

    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      window.clearTimeout(safetyTimer);
      document.removeEventListener('keydown', handleKeyDown);
      mq?.removeEventListener?.('change', handleReducedChange);
    };
    // Run once on initial load/reload
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === 'done') return null;

  const isExiting = phase === 'exiting';

  return (
    <div
      className={`synqora-neon-intro fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-[#00030D] ${
        isExiting ? 'is-exiting pointer-events-none' : ''
      }`}
      aria-label={`${CONTACT_INFO.brandName} intro`}
      aria-hidden={isExiting ? 'true' : undefined}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Sweeping orbital light streak behind the logo */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 420"
        className="synqora-neon-intro__orbit pointer-events-none absolute h-auto w-[min(780px,94vw)] -translate-y-[8%]"
      >
        <defs>
          <linearGradient id="synqoraOrbitGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0" />
            <stop offset="45%" stopColor="#60A5FA" stopOpacity="0.9" />
            <stop offset="78%" stopColor="#A78BFA" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M 110 310 A 320 260 0 0 1 450 56"
          fill="none"
          stroke="url(#synqoraOrbitGrad)"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="synqora-neon-intro__orbit-path"
        />
      </svg>

      {/* Crisp brand lockup with luminous blue/violet glow and light sweep */}
      <div className="synqora-neon-intro__stage relative z-10 -mt-[12vh] flex flex-col items-center px-6">
        <div className="synqora-neon-intro__halo pointer-events-none absolute inset-x-0 -top-8 bottom-0" />

        <div className="synqora-neon-intro__logo-wrap relative">
          <img
            src="/assets/synqora-logo-dark.png"
            alt={CONTACT_INFO.brandName}
            width={734}
            height={228}
            loading="eager"
            decoding="sync"
            className="synqora-neon-intro__logo relative h-auto w-[min(420px,78vw)] select-none object-contain"
          />
          <span
            aria-hidden="true"
            className="synqora-neon-intro__sheen-mask pointer-events-none absolute inset-0"
          >
            <span className="synqora-neon-intro__sheen absolute inset-0" />
          </span>
        </div>

        <p className="synqora-neon-intro__tagline mt-4 text-center font-[Outfit,system-ui,sans-serif] text-[0.68rem] font-medium uppercase tracking-[0.28em] text-[#CBD5E1] sm:mt-5 sm:text-[0.8rem] sm:tracking-[0.34em]">
          Innovation &middot; Integration &middot; Growth
        </p>
      </div>

      <button
        type="button"
        onClick={() => dismiss(false)}
        aria-label="Skip intro"
        className="synqora-neon-intro__skip absolute bottom-6 right-6 z-20 inline-flex min-h-[36px] items-center rounded-[8px] border border-white/15 bg-[#0B1221]/75 px-3.5 text-[0.78rem] font-medium tracking-[0.02em] text-[#CBD5E1] transition-colors hover:border-white/30 hover:bg-[#131C31] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] sm:bottom-8 sm:right-8"
      >
        Skip
      </button>
    </div>
  );
}
