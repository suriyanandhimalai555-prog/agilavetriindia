import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Building2 } from 'lucide-react';

export type Scene3DType =
  | 'hero-network'
  | 'avg-courier'
  | 'avg-bus'
  | 'avg-global'
  | 'avg-pay'
  | 'primetech'
  | 'super-stockist'
  | 'local-stockist';

interface Animated3DSceneProps {
  src: string;
  alt: string;
  scene: Scene3DType;
  className?: string;
  imgClassName?: string;
  parallax?: boolean;
  eager?: boolean;
  flowDelay?: number;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Reliable viewport reveal hook matching ScrollReveal.tsx so 3D cards never stay invisible on mobile.
 */
function useSceneReveal(ref: React.RefObject<HTMLElement | null>, eager: boolean): boolean {
  const prefersReducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 'some' });
  const [revealed, setRevealed] = useState<boolean>(() => Boolean(prefersReducedMotion || eager));

  useEffect(() => {
    if (prefersReducedMotion || eager || inView) {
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
  }, [eager, inView, prefersReducedMotion, ref]);

  return prefersReducedMotion || revealed;
}

function getMotionClass(scene: Scene3DType): string {
  switch (scene) {
    case 'avg-courier':
      return 'animate-courier-drive';
    case 'avg-bus':
      return 'animate-bus-cruise';
    case 'avg-global':
      return 'animate-globe-float';
    case 'avg-pay':
      return 'animate-pay-float';
    case 'primetech':
      return 'animate-iso-float';
    case 'hero-network':
      return 'animate-photo-flow';
    case 'super-stockist':
    case 'local-stockist':
    default:
      return 'animate-iso-float';
  }
}

function SceneOverlay({ scene }: { scene: Scene3DType }) {
  switch (scene) {
    case 'avg-courier':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 1376 768"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          <defs>
            <linearGradient id="courierAsphaltMask" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#93A3B8" />
              <stop offset="50%" stopColor="#9DACC1" />
              <stop offset="100%" stopColor="#AEBCCF" />
            </linearGradient>
            <filter id="courierRoadBlur" x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation="2.5" />
            </filter>
          </defs>

          {/* Soft asphalt strip covering static dashes so animated road stripes glide smoothly backward */}
          <line
            x1="300"
            y1="776"
            x2="1386"
            y2="342"
            stroke="url(#courierAsphaltMask)"
            strokeWidth="16"
            filter="url(#courierRoadBlur)"
          />

          {/* Crisp white dashed center lane streaming smoothly backward as the van drives forward */}
          <path
            d="M 300 776 L 1386 342"
            fill="none"
            stroke="rgba(255, 255, 255, 0.94)"
            strokeWidth="7.5"
            strokeLinecap="butt"
            strokeDasharray="48 62"
            className="animate-road-flow-fast"
          />

          {/* Subtle asphalt speed-glint streaks passing smoothly along the road */}
          <path
            d="M 0 760 L 340 624"
            fill="none"
            stroke="rgba(255, 255, 255, 0.28)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="34 76"
            className="animate-road-flow-fast"
          />
          <path
            d="M 850 755 L 1376 544"
            fill="none"
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="40 70"
            className="animate-road-flow-fast"
          />

          {/* Glowing royal-blue route stream flowing from pickup pin curve straight toward the moving van */}
          <path
            d="M 1152 224 C 1228 242, 1244 274, 1188 302 L 968 388"
            fill="none"
            stroke="rgba(125, 211, 252, 0.9)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="36 74"
            className="animate-road-flow-fast"
          />

          {/* Pulsing GPS location beacon at the pickup 3D map pin */}
          <circle
            cx="1152"
            cy="184"
            r="16"
            fill="rgba(59, 130, 246, 0.24)"
            stroke="rgba(147, 197, 253, 0.9)"
            strokeWidth="2.5"
            className="animate-beacon-ping"
          />

          {/* Subtle warm LED headlight shimmer */}
          <ellipse
            cx="512"
            cy="520"
            rx="22"
            ry="11"
            transform="rotate(-14 512 520)"
            fill="rgba(255, 255, 255, 0.28)"
            className="animate-store-shimmer"
          />

          {/* Front wheel counter-clockwise rolling hub & spoke motion (aligned to 587, 578) */}
          <g transform="translate(587, 578) rotate(14) scale(0.72, 1)">
            <g className="animate-wheel-spin-fast">
              <circle
                cx="0"
                cy="0"
                r="22"
                fill="none"
                stroke="rgba(241, 245, 249, 0.55)"
                strokeWidth="3.2"
                strokeDasharray="9 14"
              />
              <line x1="-17" y1="0" x2="17" y2="0" stroke="rgba(226, 232, 240, 0.45)" strokeWidth="2.4" />
              <line x1="0" y1="-17" x2="0" y2="17" stroke="rgba(226, 232, 240, 0.45)" strokeWidth="2.4" />
              <circle
                cx="0"
                cy="0"
                r="33"
                fill="none"
                stroke="rgba(148, 163, 184, 0.25)"
                strokeWidth="2.2"
                strokeDasharray="12 18"
              />
            </g>
          </g>

          {/* Rear wheel counter-clockwise rolling hub & spoke motion (aligned to 878, 462) */}
          <g transform="translate(878, 462) rotate(14) scale(0.72, 1)">
            <g className="animate-wheel-spin-fast">
              <circle
                cx="0"
                cy="0"
                r="20"
                fill="none"
                stroke="rgba(241, 245, 249, 0.52)"
                strokeWidth="3"
                strokeDasharray="8 13"
              />
              <line x1="-15" y1="0" x2="15" y2="0" stroke="rgba(226, 232, 240, 0.42)" strokeWidth="2.2" />
              <line x1="0" y1="-15" x2="0" y2="15" stroke="rgba(226, 232, 240, 0.42)" strokeWidth="2.2" />
              <circle
                cx="0"
                cy="0"
                r="30"
                fill="none"
                stroke="rgba(148, 163, 184, 0.24)"
                strokeWidth="2"
                strokeDasharray="10 16"
              />
            </g>
          </g>
        </svg>
      );

    case 'avg-bus':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          {/* Glowing highway speed streams under and ahead of the coach */}
          <path
            d="M 1360 448 C 1280 515, 1135 588, 860 662 C 560 742, 280 818, 0 885"
            fill="none"
            stroke="rgba(253, 186, 116, 0.76)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="48 64"
            className="animate-road-flow-fast"
          />
          <path
            d="M 1465 462 C 1385 538, 1210 622, 930 704 C 655 786, 360 858, 120 905"
            fill="none"
            stroke="rgba(244, 63, 94, 0.58)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="36 74"
            className="animate-road-flow-fast"
          />

          {/* Front coach wheel spin */}
          <g transform="translate(775, 578) rotate(8) scale(0.7, 1)">
            <g className="animate-wheel-spin-fast">
              <circle
                cx="0"
                cy="0"
                r="32"
                fill="none"
                stroke="rgba(255, 255, 255, 0.52)"
                strokeWidth="3.5"
                strokeDasharray="11 15"
              />
              <line x1="-20" y1="0" x2="20" y2="0" stroke="rgba(224, 242, 254, 0.4)" strokeWidth="2.5" />
              <line x1="0" y1="-20" x2="0" y2="20" stroke="rgba(224, 242, 254, 0.4)" strokeWidth="2.5" />
            </g>
          </g>

          {/* Rear coach wheel spin */}
          <g transform="translate(1084, 502) rotate(8) scale(0.7, 1)">
            <g className="animate-wheel-spin-fast">
              <circle
                cx="0"
                cy="0"
                r="24"
                fill="none"
                stroke="rgba(255, 255, 255, 0.48)"
                strokeWidth="3"
                strokeDasharray="9 13"
              />
              <line x1="-15" y1="0" x2="15" y2="0" stroke="rgba(224, 242, 254, 0.36)" strokeWidth="2" />
              <line x1="0" y1="-15" x2="0" y2="15" stroke="rgba(224, 242, 254, 0.36)" strokeWidth="2" />
            </g>
          </g>
        </svg>
      );

    case 'avg-global':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          <defs>
            <clipPath id="avgGlobeSphereClip">
              <circle cx="800" cy="422" r="228" />
            </clipPath>
          </defs>

          {/* Continuous 360-degree rotating meridian & longitude grid inside the Earth globe */}
          <g clipPath="url(#avgGlobeSphereClip)" opacity="0.55">
            <g className="animate-globe-meridians">
              <ellipse cx="800" cy="422" rx="76" ry="228" fill="none" stroke="rgba(186, 230, 253, 0.55)" strokeWidth="2" />
              <ellipse cx="800" cy="422" rx="154" ry="228" fill="none" stroke="rgba(125, 211, 252, 0.45)" strokeWidth="2" />
              <line x1="800" y1="194" x2="800" y2="650" stroke="rgba(224, 242, 254, 0.45)" strokeWidth="1.8" />
            </g>
            <ellipse cx="800" cy="422" rx="228" ry="62" fill="none" stroke="rgba(186, 230, 253, 0.35)" strokeWidth="1.5" />
          </g>

          {/* Glowing orbital trade streams sweeping smoothly around the shipping ring */}
          <ellipse
            cx="800"
            cy="494"
            rx="565"
            ry="230"
            transform="rotate(-9 800 494)"
            fill="none"
            stroke="rgba(56, 189, 248, 0.72)"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="95 280"
            className="animate-orbit-flow"
          />
          <ellipse
            cx="792"
            cy="452"
            rx="468"
            ry="348"
            transform="rotate(-38 792 452)"
            fill="none"
            stroke="rgba(147, 197, 253, 0.65)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="70 310"
            className="animate-orbit-flow-reverse"
          />

          {/* Pulsing India–UAE commercial hub nodes on the globe */}
          <circle cx="946" cy="396" r="10" fill="rgba(56, 189, 248, 0.4)" stroke="#e0f2fe" strokeWidth="2" className="animate-beacon-ping" />
          <circle cx="888" cy="368" r="8" fill="rgba(59, 130, 246, 0.45)" stroke="#ffffff" strokeWidth="1.8" className="animate-beacon-ping" />
        </svg>
      );

    case 'avg-pay':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          {/* Animated contactless NFC wave ripples from the card */}
          <g transform="translate(580, 482) rotate(-36)">
            <path
              d="M 12 -18 A 24 24 0 0 1 12 18"
              fill="none"
              stroke="rgba(204, 251, 241, 0.9)"
              strokeWidth="4"
              strokeLinecap="round"
              className="animate-nfc-wave"
            />
            <path
              d="M 28 -32 A 44 44 0 0 1 28 32"
              fill="none"
              stroke="rgba(94, 234, 212, 0.82)"
              strokeWidth="4"
              strokeLinecap="round"
              className="animate-nfc-wave-delay"
            />
            <path
              d="M 46 -46 A 64 64 0 0 1 46 46"
              fill="none"
              stroke="rgba(20, 184, 166, 0.68)"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="animate-nfc-wave-delay-2"
            />
          </g>

          {/* Terminal payment confirmation halo over the checkmark icon */}
          <circle
            cx="1090"
            cy="588"
            r="36"
            fill="rgba(20, 184, 166, 0.16)"
            stroke="rgba(94, 234, 212, 0.9)"
            strokeWidth="3"
            className="animate-success-pulse"
          />
        </svg>
      );

    case 'primetech':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          {/* High-speed fiber data streams flowing between software UI and enterprise core cube */}
          <path
            d="M 686 588 C 790 612, 855 685, 965 654 C 1020 638, 1060 610, 1110 582"
            fill="none"
            stroke="rgba(216, 180, 254, 0.9)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="28 62"
            className="animate-data-stream"
          />
          <path
            d="M 790 385 C 860 412, 912 456, 985 452"
            fill="none"
            stroke="rgba(192, 132, 252, 0.85)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="24 54"
            className="animate-data-stream"
          />
          <circle
            cx="1165"
            cy="352"
            r="24"
            fill="rgba(233, 213, 255, 0.22)"
            stroke="rgba(216, 180, 254, 0.78)"
            strokeWidth="2.5"
            className="animate-beacon-ping"
          />
        </svg>
      );

    case 'hero-network':
      return null;

    case 'super-stockist': {
      const renderIsoTruck = (frontClass: string, rearClass: string) => (
        <>
          {/* Front-3/4 isometric truck (default: driving DOWN-LEFT along -28° road; mirrored: DOWN-RIGHT) */}
          <g className={frontClass}>
            {/* Soft isometric road shadow aligned to -28° lane */}
            <ellipse
              cx="4"
              cy="17"
              rx="48"
              ry="14"
              transform="rotate(-26 4 17)"
              fill="rgba(6, 23, 57, 0.36)"
            />
            {/* White cargo box stretching up-right behind cab */}
            <polygon points="-12,-18 36,-42 52,-33 4,-9" fill="url(#truckBoxTop)" stroke="#CBD5E1" strokeWidth="0.9" />
            <polygon points="4,-9 52,-33 52,-11 4,13" fill="url(#truckBoxSide)" stroke="#CBD5E1" strokeWidth="0.9" />
            <polygon points="-12,-18 4,-9 4,13 -12,4" fill="#DCE6F5" stroke="#BFDBFE" strokeWidth="0.9" />
            {/* Royal-blue Agilavetri lower trim band along container */}
            <polygon points="4,7 52,-17 52,-12 4,12" fill="#1D4ED8" opacity="0.92" />
            {/* Royal-blue cab leading at bottom-left */}
            <polygon points="-34,-5 -12,-17 0,-10 -22,2" fill="#3B82F6" />
            <polygon points="-22,2 0,-10 0,14 -22,25" fill="url(#truckCabBlue)" />
            <polygon points="-38,11 -34,-5 -22,2 -22,25 -38,17" fill="#143A93" />
            {/* Dark tinted front-left windshield */}
            <polygon points="-35,5 -32,-2 -23,3 -23,11" fill="#091D48" opacity="0.9" />
            {/* Warm headlights */}
            <circle cx="-35" cy="14" r="2.2" fill="#FEF08A" />
            <circle cx="-26" cy="20" r="2.2" fill="#FEF08A" />
            {/* Spinning wheels aligned along the -28° road lane */}
            <g transform="translate(-14, 21)">
              <ellipse cx="0" cy="0" rx="5.5" ry="6.8" fill="#0F172A" />
              <g className="animate-wheel-spin">
                <circle cx="0" cy="0" r="2.8" fill="none" stroke="#CBD5E1" strokeWidth="1.4" strokeDasharray="3 3" />
              </g>
            </g>
            <g transform="translate(12, 8)">
              <ellipse cx="0" cy="0" rx="5.5" ry="6.8" fill="#0F172A" />
              <g className="animate-wheel-spin">
                <circle cx="0" cy="0" r="2.8" fill="none" stroke="#CBD5E1" strokeWidth="1.4" strokeDasharray="3 3" />
              </g>
            </g>
            <g transform="translate(36, -4)">
              <ellipse cx="0" cy="0" rx="5.2" ry="6.4" fill="#0F172A" />
              <g className="animate-wheel-spin">
                <circle cx="0" cy="0" r="2.6" fill="none" stroke="#CBD5E1" strokeWidth="1.4" strokeDasharray="3 3" />
              </g>
            </g>
          </g>

          {/* Rear-3/4 isometric truck (default: driving UP-RIGHT along lower highway; mirrored: UP-LEFT into gate) */}
          <g className={rearClass}>
            <ellipse
              cx="0"
              cy="15"
              rx="48"
              ry="14"
              transform="rotate(-26 0 15)"
              fill="rgba(6, 23, 57, 0.36)"
            />
            {/* Royal-blue cab leading at top-right */}
            <polygon points="10,-32 32,-43 44,-36 22,-25" fill="#3B82F6" />
            <polygon points="22,-25 44,-36 44,-14 22,-3" fill="url(#truckCabBlue)" />
            <polygon points="10,-32 22,-25 22,-3 10,-10" fill="#143A93" />
            {/* White cargo container trailing down-left in foreground */}
            <polygon points="-42,-16 8,-40 24,-31 -26,-7" fill="url(#truckBoxTop)" stroke="#CBD5E1" strokeWidth="0.9" />
            <polygon points="-26,-7 24,-31 24,-9 -26,15" fill="url(#truckBoxSide)" stroke="#CBD5E1" strokeWidth="0.9" />
            {/* Rear cargo doors facing viewer-left */}
            <polygon points="-42,-16 -26,-7 -26,15 -42,6" fill="#DCE6F5" stroke="#94A3B8" strokeWidth="0.9" />
            <line x1="-34" y1="-11" x2="-34" y2="10" stroke="#94A3B8" strokeWidth="1" />
            {/* Subtle red tail-lights on rear bumper */}
            <circle cx="-39" cy="6" r="1.9" fill="#F87171" />
            <circle cx="-29" cy="11" r="1.9" fill="#F87171" />
            {/* Royal-blue accent band along side */}
            <polygon points="-26,9 24,-15 24,-10 -26,14" fill="#1D4ED8" opacity="0.92" />
            {/* Spinning wheels aligned along the -28° road lane */}
            <g transform="translate(-14, 15)">
              <ellipse cx="0" cy="0" rx="5.5" ry="6.8" fill="#0F172A" />
              <g className="animate-wheel-spin">
                <circle cx="0" cy="0" r="2.8" fill="none" stroke="#CBD5E1" strokeWidth="1.4" strokeDasharray="3 3" />
              </g>
            </g>
            <g transform="translate(8, 4)">
              <ellipse cx="0" cy="0" rx="5.5" ry="6.8" fill="#0F172A" />
              <g className="animate-wheel-spin">
                <circle cx="0" cy="0" r="2.8" fill="none" stroke="#CBD5E1" strokeWidth="1.4" strokeDasharray="3 3" />
              </g>
            </g>
            <g transform="translate(30, -8)">
              <ellipse cx="0" cy="0" rx="5.2" ry="6.4" fill="#0F172A" />
              <g className="animate-wheel-spin">
                <circle cx="0" cy="0" r="2.6" fill="none" stroke="#CBD5E1" strokeWidth="1.4" strokeDasharray="3 3" />
              </g>
            </g>
          </g>
        </>
      );

      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 1376 768"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          <defs>
            <linearGradient id="hubRoadPatchGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1D51C4" />
              <stop offset="100%" stopColor="#2661D8" />
            </linearGradient>
            <linearGradient id="hubApronPatchGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#DFE7F3" />
              <stop offset="100%" stopColor="#E6EDF7" />
            </linearGradient>
            <linearGradient id="truckBoxTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2ECF9" />
            </linearGradient>
            <linearGradient id="truckBoxSide" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F3F7FC" />
              <stop offset="100%" stopColor="#CBD8EE" />
            </linearGradient>
            <linearGradient id="truckCabBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#143A93" />
            </linearGradient>
            <filter id="hubPatchBlur" x="-12%" y="-12%" width="124%" height="124%">
              <feGaussianBlur stdDeviation="2" />
            </filter>
          </defs>

          {/* Clean architectural mask removing the static highway truck (concrete apron + blue asphalt + curb) */}
          <polygon
            points="1174,560 1344,470 1336,448 1246,456 1174,520"
            fill="url(#hubApronPatchGrad)"
            filter="url(#hubPatchBlur)"
          />
          <polygon
            points="1166,564 1364,458 1376,506 1198,608"
            fill="url(#hubRoadPatchGrad)"
          />
          <line
            x1="1168"
            y1="564"
            x2="1366"
            y2="458"
            stroke="#DDE8F8"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <line
            x1="1188"
            y1="598"
            x2="1374"
            y2="496"
            stroke="rgba(191, 219, 254, 0.7)"
            strokeWidth="3"
            strokeDasharray="24 22"
          />

          {/* Subtle glowing road-guide pulse strictly following the highway + IN/OUT hub courtyard circle */}
          <path
            d="M 1376 482 L 1055 654 L 992 604 L 956 568 L 878 598 C 824 618, 804 636, 845 644 L 912 646 L 1015 648 L 1078 678 L 1376 516"
            fill="none"
            stroke="rgba(125, 211, 252, 0.58)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="16 20"
            className="animate-road-flow"
          />

          {/* Container Truck A: enters on upper highway lane, loops open hub courtyard, returns on lower highway lane */}
          <g className="animate-container-loop-a">
            <g className="animate-container-mirror-a">
              {renderIsoTruck('animate-container-front-a', 'animate-container-rear-a')}
            </g>
          </g>

          {/* Container Truck B: staggered 7s behind for continuous circular replenishment flow */}
          <g className="animate-container-loop-b">
            <g className="animate-container-mirror-b">
              {renderIsoTruck('animate-container-front-b', 'animate-container-rear-b')}
            </g>
          </g>
        </svg>
      );
    }

    case 'local-stockist':
    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 1376 768"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          <defs>
            <linearGradient id="localRoadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#DCE8F8" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#CFDFF5" stopOpacity="0.94" />
              <stop offset="100%" stopColor="#DCE8F8" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="scootySidewalkPatch" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D7D8DD" />
              <stop offset="100%" stopColor="#C9CBD2" />
            </linearGradient>
            <linearGradient id="scootyBoxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="scootyBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#DCE6F5" />
            </linearGradient>
            <filter id="softEdgeBlur" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
          </defs>

          {/* Native-styled isometric street wrapping cleanly outside the storefront sidewalk curb */}
          <polygon
            points="135,486 728,725 1278,488 1358,522 728,796 52,522"
            fill="url(#localRoadGrad)"
          />
          {/* Crisp curb edge accent separating sidewalk plinth and street */}
          <polyline
            points="135,486 728,725 1278,488"
            fill="none"
            stroke="rgba(148, 163, 184, 0.55)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Subtle road lane divider dashes parallel to both storefront curbs */}
          <path
            d="M 104 510 L 728 756 L 1312 504"
            fill="none"
            stroke="rgba(255, 255, 255, 0.9)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="18 20"
            className="animate-road-flow"
          />

          {/* Seamless architectural mask hiding the static parked scooty ONLY while it is out on the road */}
          <g className="animate-scooty-spot-mask">
            {/* Sidewalk concrete slab covering tires & cast shadow */}
            <polygon
              points="786,580 916,544 920,598 798,634"
              fill="url(#scootySidewalkPatch)"
              filter="url(#softEdgeBlur)"
            />
            {/* Warm storefront glass/window backdrop behind handlebars */}
            <polygon
              points="794,520 854,504 854,562 794,580"
              fill="#EAE2D6"
              filter="url(#softEdgeBlur)"
            />
            {/* Crisp white architectural column between window and blue door */}
            <polygon
              points="852,502 878,496 878,554 852,562"
              fill="#F1F4F8"
              filter="url(#softEdgeBlur)"
            />
            {/* Lower royal-blue door leaf behind the delivery box */}
            <polygon
              points="876,498 914,492 914,548 876,554"
              fill="#1E40AF"
              filter="url(#softEdgeBlur)"
            />
            {/* Terracotta brick base trim continuation */}
            <polygon
              points="794,568 860,548 860,562 794,582"
              fill="#9F6E58"
              filter="url(#softEdgeBlur)"
            />
            {/* Matching sidewalk tile grout line */}
            <line
              x1="796"
              y1="606"
              x2="914"
              y2="564"
              stroke="rgba(148, 163, 184, 0.45)"
              strokeWidth="1.5"
            />
          </g>

          {/* Animated 3D-Shaded Delivery Scooty (departs along corner road & returns to exact parked spot) */}
          <g className="animate-scooty-trip">
            <g className="animate-scooty-mirror">
              {/* Front-3/4 scooty (default: heading DOWN-LEFT; mirrored: heading DOWN-RIGHT) */}
              <g className="animate-scooty-front">
                <ellipse cx="2" cy="38" rx="44" ry="13" transform="rotate(-18 2 38)" fill="rgba(15, 23, 42, 0.28)" />
                <g transform="translate(28, 22)">
                  <ellipse cx="0" cy="0" rx="12" ry="14" fill="#0F172A" />
                  <g className="animate-wheel-spin">
                    <circle cx="0" cy="0" r="5.5" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 5" />
                  </g>
                </g>
                <g transform="translate(-30, 32)">
                  <ellipse cx="0" cy="0" rx="12" ry="15" fill="#0F172A" />
                  <g className="animate-wheel-spin">
                    <circle cx="0" cy="0" r="5.5" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 5" />
                  </g>
                </g>
                <path d="M -26 22 L 6 22 L 36 12 L 34 -2 L -14 6 Z" fill="#1D4ED8" />
                <path
                  d="M -36 20 C -40 2, -30 -16, -15 -22 L -4 -14 C -11 0, -13 13, -11 22 Z"
                  fill="url(#scootyBodyGrad)"
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                />
                <path d="M -40 24 C -36 15, -23 13, -17 22" fill="#2563EB" />
                <ellipse cx="-27" cy="-4" rx="5.5" ry="9.5" fill="#2563EB" opacity="0.88" />
                <ellipse cx="-31" cy="-12" rx="4.2" ry="5" fill="#FEF08A" />
                <polygon points="-35,-14 -64,-3 -56,12 -33,-6" fill="rgba(254, 240, 138, 0.24)" />
                <line x1="-17" y1="-22" x2="-28" y2="-28" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
                <line x1="-9" y1="-20" x2="2" y2="-24" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="-30" cy="-30" r="2.8" fill="#334155" />
                <path d="M -2 3 Q 13 -6 26 1 Q 15 11 -2 9 Z" fill="#1E293B" />
                {/* Royal-blue rear cargo box */}
                <polygon points="10,-40 44,-51 58,-38 24,-27" fill="#60A5FA" />
                <polygon points="10,-40 24,-27 24,3 10,-10" fill="#1E40AF" />
                <polygon points="24,-27 58,-38 58,-8 24,3" fill="url(#scootyBoxGrad)" stroke="#1D4ED8" strokeWidth="1" />
                <path d="M 35 -19 C 39 -25, 48 -23, 46 -15 C 44 -10, 36 -11, 35 -19 Z" fill="#FFFFFF" opacity="0.92" />
              </g>

              {/* Rear-3/4 scooty (default: heading UP-RIGHT; mirrored: heading UP-LEFT along front-left road) */}
              <g className="animate-scooty-rear">
                <ellipse cx="0" cy="36" rx="44" ry="13" transform="rotate(-18 0 36)" fill="rgba(15, 23, 42, 0.28)" />
                {/* Front wheel leading at top-right */}
                <g transform="translate(30, 16)">
                  <ellipse cx="0" cy="0" rx="11" ry="13" fill="#0F172A" />
                  <g className="animate-wheel-spin">
                    <circle cx="0" cy="0" r="5" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 5" />
                  </g>
                </g>
                {/* Rear wheel trailing at bottom-left */}
                <g transform="translate(-22, 32)">
                  <ellipse cx="0" cy="0" rx="12" ry="15" fill="#0F172A" />
                  <g className="animate-wheel-spin">
                    <circle cx="0" cy="0" r="5.5" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 5" />
                  </g>
                </g>
                {/* Front fairing & handlebars leading up-right */}
                <path
                  d="M 14 14 L 36 4 C 38 -12, 32 -24, 18 -28 L 8 -18 Z"
                  fill="url(#scootyBodyGrad)"
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                />
                <line x1="18" y1="-28" x2="8" y2="-33" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
                <line x1="24" y1="-26" x2="36" y2="-29" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
                {/* Scooty body & seat */}
                <path d="M -24 22 L 18 14 L 22 0 L -22 8 Z" fill="#1D4ED8" />
                <path d="M -10 2 Q 6 -6 18 0 Q 8 9 -10 8 Z" fill="#1E293B" />
                {/* Royal-blue delivery cargo box trailing in foreground-left */}
                <polygon points="-44,-34 -10,-46 6,-33 -28,-21" fill="#60A5FA" />
                <polygon points="-44,-34 -28,-21 -28,10 -44,-3" fill="#1E40AF" />
                <polygon points="-28,-21 6,-33 6,-2 -28,10" fill="url(#scootyBoxGrad)" stroke="#1D4ED8" strokeWidth="1" />
                {/* Red rear tail-light */}
                <ellipse cx="-36" cy="14" rx="4.5" ry="2.6" fill="#F87171" />
                <path d="M -17 -13 C -13 -19, -4 -17, -6 -9 C -8 -4, -16 -5, -17 -13 Z" fill="#FFFFFF" opacity="0.92" />
              </g>
            </g>
          </g>
        </svg>
      );
  }
}

/**
 * Interactive 3D Isometric illustration viewport with scene-specific GPU animations
 * (wheel rotations, moving road lanes, 360° globe meridians, contactless payment waves,
 * fiber data streams) and subtle desktop 3D cursor perspective tilt.
 */
export default function Animated3DScene({
  src,
  alt,
  scene,
  className = '',
  imgClassName = '',
  parallax = false,
  eager = false,
  flowDelay = 0,
}: Animated3DSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReveal = useSceneReveal(containerRef, eager);
  const [failed, setFailed] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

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
  const motionClass = prefersReducedMotion ? '' : getMotionClass(scene);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 4.5).toFixed(2)),
      rotateY: Number((x * 5.2).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`overflow-hidden relative scene-3d-stage ${className}`}
    >
      {failed ? (
        <div className="w-full h-full bg-gradient-to-br from-royal-50 via-blue-50 to-royal-100 flex flex-col items-center justify-center gap-2 p-6 text-center">
          <Building2 className="w-8 h-8 text-royal-700/70" />
          <span className="text-xs font-medium text-royal-900/75 max-w-xs">{alt}</span>
        </div>
      ) : (
        <motion.div
          className="w-full h-full will-change-transform"
          style={enableParallax ? { y: parallaxY } : undefined}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 10 }}
          animate={shouldReveal ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.97, y: 10 }}
          transition={{ duration: 0.65, ease: SMOOTH_EASE }}
        >
          <div
            className="w-full h-full scene-3d-card"
            style={
              isDesktop && !prefersReducedMotion
                ? {
                    transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                  }
                : undefined
            }
          >
            <div
              className={`relative w-full h-full ${motionClass}`}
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
                className={`w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03] ${imgClassName}`}
              />
              {!prefersReducedMotion && <SceneOverlay scene={scene} />}
            </div>
          </div>

          {!prefersReducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-silk-sheen"
              style={flowDelay ? { animationDelay: `${Math.abs(flowDelay)}s` } : undefined}
            />
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-royal-950/6 via-transparent to-white/15 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
        </motion.div>
      )}
    </div>
  );
}
