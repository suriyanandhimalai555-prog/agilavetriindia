import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { Building2 } from 'lucide-react';

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Reliable viewport reveal hook that works on tall mobile elements and scaled iframe previews.
 * Uses IntersectionObserver (amount: 'some') plus a lightweight bounding-rect fallback on scroll/resize
 * so content NEVER remains stuck at opacity: 0 on mobile screens.
 */
function useReliableReveal(
  ref: React.RefObject<HTMLElement | null>,
  immediate: boolean,
  ready: boolean
): boolean {
  const prefersReducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 'some' });
  const [revealed, setRevealed] = useState<boolean>(() => Boolean(prefersReducedMotion));

  useEffect(() => {
    if (prefersReducedMotion) {
      setRevealed(true);
      return;
    }
    if (immediate) {
      if (ready) setRevealed(true);
      return;
    }
    if (inView) {
      setRevealed(true);
      return;
    }

    const checkRect = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      if (rect.top < vh + 80 && rect.bottom > -40) {
        setRevealed(true);
      }
    };

    checkRect();
    window.addEventListener('scroll', checkRect, { passive: true });
    window.addEventListener('resize', checkRect, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkRect);
      window.removeEventListener('resize', checkRect);
    };
  }, [inView, immediate, ready, prefersReducedMotion, ref]);

  return prefersReducedMotion || revealed;
}

/**
 * Hairline cobalt scroll progress bar fixed to top of viewport.
 */
export function ScrollProgressBar() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-royal-600 via-blue-500 to-royal-700 origin-left z-[60] pointer-events-none"
      style={{ scaleX }}
    />
  );
}

interface TextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p';
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  ready?: boolean;
}

/**
 * Scroll-triggered word-by-word text reveal with reliable mobile intersection detection.
 */
export function TextReveal({
  text,
  as = 'h2',
  className = '',
  style,
  delay = 0,
  stagger = 0.045,
  immediate = false,
  ready = true,
}: TextRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const shouldReveal = useReliableReveal(containerRef, immediate, ready);
  const words = text.split(' ');
  const Tag = as;

  if (prefersReducedMotion) {
    return (
      <Tag className={className} style={style}>
        {text}
      </Tag>
    );
  }

  return (
    <Tag ref={containerRef as React.RefObject<never>} className={className} style={style}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]"
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={{ opacity: 0, y: '65%' }}
            animate={shouldReveal ? { opacity: 1, y: '0%' } : { opacity: 0, y: '65%' }}
            transition={{
              duration: 0.52,
              delay: delay + index * stagger,
              ease: SMOOTH_EASE,
            }}
          >
            {word}
            {index < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

interface FadeSlideUpProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  scale?: boolean;
  immediate?: boolean;
  ready?: boolean;
}

/**
 * Smooth scroll-triggered fade-in, slide-up, and optional subtle scale container.
 * Uses reliable threshold-0 + bounding-rect detection so tall mobile cards always appear cleanly.
 */
export function FadeSlideUp({
  children,
  className = '',
  delay = 0,
  y = 22,
  scale = false,
  immediate = false,
  ready = true,
}: FadeSlideUpProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReveal = useReliableReveal(containerRef, immediate, ready);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const hiddenState = scale ? { opacity: 0, y, scale: 0.98 } : { opacity: 0, y };
  const visibleState = scale ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, y: 0 };

  return (
    <motion.div
      ref={containerRef}
      className={className}
      initial={hiddenState}
      animate={shouldReveal ? visibleState : hiddenState}
      transition={{ duration: 0.55, delay, ease: SMOOTH_EASE }}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedStatProps {
  value: string;
  className?: string;
  durationMs?: number;
}

/**
 * Smooth viewport-triggered count-up for existing verified statistics (e.g. "85+", "8", "6", "1 : 50").
 * Preserves exact prefixes, ratios, and suffixes without altering any number.
 */
export function AnimatedStat({ value, className = '', durationMs = 1000 }: AnimatedStatProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (prefersReducedMotion || !inView) {
      setDisplay(value);
      return;
    }

    const match = value.match(/^(.*?)(\d+)(\D*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }

    const [, prefix, digits, suffix] = match;
    const target = Number.parseInt(digits, 10);
    if (!Number.isFinite(target) || target <= 0) {
      setDisplay(value);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.max(1, Math.round(eased * target));
      setDisplay(`${prefix}${current}${suffix}`);
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [inView, prefersReducedMotion, value, durationMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
    </span>
  );
}

interface Isometric3DVisualProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  parallax?: boolean;
  floatDelay?: number;
  eager?: boolean;
}

/**
 * Dedicated motion wrapper ONLY for suitable 3D Isometric Illustrations.
 * Disables scroll parallax on narrow touch devices for buttery 60fps mobile scrolling.
 */
export function Isometric3DVisual({
  src,
  alt,
  className = '',
  imgClassName = '',
  parallax = false,
  floatDelay = 0,
  eager = false,
}: Isometric3DVisualProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReveal = useReliableReveal(containerRef, eager, true);
  const [failed, setFailed] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const update = () => setIsDesktop(window.innerWidth >= 1024);
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [-14, 14]);
  const enableParallax = parallax && isDesktop && !prefersReducedMotion;

  return (
    <div ref={containerRef} className={`overflow-hidden relative ${className}`}>
      {failed ? (
        <div className="w-full h-full bg-gradient-to-br from-royal-50 via-blue-50 to-royal-100 flex flex-col items-center justify-center gap-2 p-6 text-center">
          <Building2 className="w-8 h-8 text-royal-700/70" />
          <span className="text-xs font-medium text-royal-900/75 max-w-xs">{alt}</span>
        </div>
      ) : (
        <motion.div
          className="w-full h-full will-change-transform"
          style={enableParallax ? { y: parallaxY } : undefined}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 14 }}
          animate={shouldReveal ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
          transition={{ duration: 0.6, ease: SMOOTH_EASE }}
        >
          <div
            className={`w-full h-full ${prefersReducedMotion ? '' : 'animate-iso-float'}`}
            style={
              !prefersReducedMotion && floatDelay
                ? { animationDelay: `${floatDelay}s` }
                : undefined
            }
          >
            <img
              src={src}
              alt={alt}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className={`w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.045] ${imgClassName}`}
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-royal-950/10 via-transparent to-white/15 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
        </motion.div>
      )}
    </div>
  );
}

interface PhotographicVisualProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  flowDelay?: number;
}

/**
 * Clean container for authentic product, jewellery, architectural real estate,
 * corporate interior, and skyline photography with silky continuous flow and reliable mobile reveal.
 */
export function PhotographicVisual({
  src,
  alt,
  className = '',
  imgClassName = '',
  eager = false,
  flowDelay = 0,
}: PhotographicVisualProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReveal = useReliableReveal(containerRef, eager, true);
  const [failed, setFailed] = useState(false);

  return (
    <div ref={containerRef} className={`overflow-hidden relative ${className}`}>
      {failed ? (
        <div className="w-full h-full bg-gradient-to-br from-slate-100 via-royal-50 to-blue-100/70 flex flex-col items-center justify-center gap-2 p-6 text-center">
          <Building2 className="w-8 h-8 text-royal-700/70" />
          <span className="text-xs font-medium text-royal-900/75 max-w-xs">{alt}</span>
        </div>
      ) : (
        <motion.div
          className="w-full h-full relative"
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.02 }}
          animate={shouldReveal ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.65, ease: SMOOTH_EASE }}
        >
          <div
            className={`w-full h-full ${prefersReducedMotion ? '' : 'animate-photo-flow'}`}
            style={
              !prefersReducedMotion && flowDelay
                ? { animationDelay: `${flowDelay}s` }
                : undefined
            }
          >
            <img
              src={src}
              alt={alt}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className={`w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035] ${imgClassName}`}
            />
          </div>
          {!prefersReducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-silk-sheen"
              style={flowDelay ? { animationDelay: `${Math.abs(flowDelay)}s` } : undefined}
            />
          )}
        </motion.div>
      )}
    </div>
  );
}
