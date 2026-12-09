import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BRAND_LOGO_URL } from './Navbar';

const BRAND_LETTERS = 'AGILAVETRI'.split('');
const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const completedRef = useRef(false);

  const finishSplash = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    const isSmallScreen = typeof window !== 'undefined' && window.innerWidth < 768;
    const durationMs = prefersReducedMotion ? 350 : isSmallScreen ? 1100 : 1850;

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, durationMs);

    // Guaranteed unmount fallback in case exit animation is interrupted on mobile/iframe
    const fallbackTimer = window.setTimeout(() => {
      finishSplash();
    }, durationMs + 750);

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, [prefersReducedMotion]);

  const handleSkip = () => {
    setVisible(false);
    window.setTimeout(finishSplash, 260);
  };

  return (
    <AnimatePresence onExitComplete={finishSplash}>
      {visible && (
        <motion.div
          key="agilavetri-splash"
          onClick={handleSkip}
          initial={{ opacity: 1, y: '0%' }}
          exit={{
            opacity: 0,
            y: prefersReducedMotion ? '0%' : '-4%',
            pointerEvents: 'none',
          }}
          transition={{ duration: prefersReducedMotion ? 0.18 : 0.45, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-[100] bg-royal-950 text-white flex flex-col items-center justify-center px-6 overflow-hidden cursor-pointer select-none"
          role="dialog"
          aria-modal="true"
          aria-label="Agilavetri India Pvt. Ltd. Welcome Animation"
        >
          {/* Architectural subtle grid backdrop */}
          <div className="absolute inset-0 bg-architectural-grid-dark pointer-events-none opacity-80" />

          {/* Ambient cobalt glow */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
            className="absolute w-[340px] sm:w-[480px] h-[340px] sm:h-[480px] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(47, 116, 240, 0.26) 0%, rgba(6, 23, 57, 0) 70%)',
            }}
          />

          <div className="relative flex flex-col items-center text-center max-w-full">
            {/* Animated Official Brand Logo */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
              className="relative px-5 py-3.5 sm:px-6 sm:py-4 rounded-2xl bg-white shadow-[0_20px_56px_rgba(47,116,240,0.42)] flex items-center justify-center"
            >
              <img
                src={BRAND_LOGO_URL}
                alt="Agilavetri India Pvt. Ltd. Logo"
                referrerPolicy="no-referrer"
                className="h-12 sm:h-16 w-auto object-contain"
              />
            </motion.div>

            {/* Staggered Wordmark Letter Slide-Up Reveal */}
            <div
              className="mt-6 sm:mt-7 flex items-center justify-center gap-[0.06em] overflow-hidden py-1"
              aria-label="AGILAVETRI"
            >
              {BRAND_LETTERS.map((letter, idx) => (
                <motion.span
                  key={`${letter}-${idx}`}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.2 + idx * 0.035,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="font-display text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-[0.12em] text-white"
                >
                  {letter}
                </motion.span>
              ))}
            </div>

            {/* Legal Subtitle Fade + Slide-Up */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.65, ease: EASE_OUT_EXPO }}
              className="mt-3 text-[11px] sm:text-sm font-medium uppercase tracking-[0.18em] text-blue-200/90"
            >
              India Pvt. Ltd. Stockist &amp; Super Stockist Network
            </motion.p>

            {/* Sleek Progress Sweep */}
            <div className="mt-7 w-40 sm:w-48 h-[2px] bg-white/15 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-400 via-white to-blue-400 rounded-full"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                style={{ transformOrigin: '0% 50%' }}
                transition={{
                  duration: prefersReducedMotion ? 0.3 : 1.1,
                  delay: 0.1,
                  ease: EASE_OUT_EXPO,
                }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSkip();
            }}
            className="absolute bottom-7 right-6 sm:bottom-8 sm:right-8 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-200/80 hover:text-white transition-colors cursor-pointer"
          >
            
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
