import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Layers, Building2, Store, LayoutGrid } from 'lucide-react';
import { COMPANY_PROFILE, HERO_METRICS, MEDIA_ASSETS } from '../../data/agilavetriData';
import {
  AnimatedStat,
  FadeSlideUp,
  TextReveal,
} from '../ui/ScrollReveal';
import Animated3DScene from '../ui/Animated3DScene';

const NETWORK_TIERS = [
  {
    id: 'corporate',
    label: 'Corporate Hub',
    metric: '85+ Branches',
    detail: 'Central brand systems, lead generation, and Sales Manager field activation.',
    image: MEDIA_ASSETS.heroTierCorporate,
    alt: 'Agilavetri corporate hub with central brand systems and Sales Managers',
  },
  {
    id: 'super-stockist',
    label: 'Super Stockist',
    metric: '1 Taluk · ~50 Panchayats',
    detail: 'Maintains primary regional inventory and supplies linked local storefronts.',
    image: MEDIA_ASSETS.heroTierSuperStockist,
    alt: 'Taluk Super Stockist warehouse supplying about 50 panchayat stockists',
  },
  {
    id: 'stockist',
    label: 'Local Stockist',
    metric: '20% Retail Margin',
    detail: 'Operates Panchayat storefronts serving everyday neighborhood buyers.',
    image: MEDIA_ASSETS.heroTierStockist,
    alt: 'Local panchayat Stockist storefront serving neighborhood buyers',
  },
];

interface HeroSectionProps {
  ready?: boolean;
  onOpenInquiry: () => void;
}

export default function HeroSection({ ready = true, onOpenInquiry }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeTier, setActiveTier] = useState<string>('super-stockist');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Preload all three tier images on mount to prevent flicker on first click
  useEffect(() => {
    NETWORK_TIERS.forEach((tier) => {
      const img = new Image();
      img.src = tier.image;
    });
  }, []);

  // Auto-rotate through tiers every 6 seconds until the user interacts
  useEffect(() => {
    if (!autoRotate || prefersReducedMotion) return;
    const intervalId = window.setInterval(() => {
      setActiveTier((current) => {
        const currentIndex = NETWORK_TIERS.findIndex((tier) => tier.id === current);
        const nextIndex = (currentIndex + 1) % NETWORK_TIERS.length;
        return NETWORK_TIERS[nextIndex].id;
      });
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, [autoRotate, prefersReducedMotion]);

  const handleSelectTier = (tierId: string) => {
    setAutoRotate(false);
    setActiveTier(tierId);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % NETWORK_TIERS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + NETWORK_TIERS.length) % NETWORK_TIERS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = NETWORK_TIERS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      handleSelectTier(NETWORK_TIERS[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const selectedTier =
    NETWORK_TIERS.find((tier) => tier.id === activeTier) ?? NETWORK_TIERS[1];

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-b from-royal-50 via-white to-white border-b border-slate-200/80"
    >
      {/* Subtle Architectural Grid + Soft Animated Corporate Ambient Lighting */}
      <div className="absolute inset-0 bg-architectural-grid pointer-events-none opacity-65" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-8%] w-[460px] h-[460px] rounded-full animate-hero-orb opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(47, 116, 240, 0.16) 0%, rgba(244, 248, 255, 0) 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-[-10%] w-[400px] h-[400px] rounded-full animate-hero-orb-slow opacity-50"
        style={{
          background:
            'radial-gradient(circle, rgba(24, 73, 169, 0.12) 0%, rgba(255, 255, 255, 0) 72%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-14 sm:pb-16 md:pt-20 md:pb-22">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Word-by-Word Reveal Statement & Primary CTA */}
          <div className="lg:col-span-6">
            <FadeSlideUp immediate ready={ready} delay={0.05} y={14}>
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-royal-700 mb-4">
                {COMPANY_PROFILE.legalName} Stockist &amp; Super Stockist Network
              </p>
            </FadeSlideUp>

            <TextReveal
              as="h1"
              immediate
              ready={ready}
              delay={0.12}
              stagger={0.055}
              text={COMPANY_PROFILE.headline}
              className="font-display font-extrabold tracking-tight text-royal-950 leading-[1.08]"
              style={{ fontSize: 'clamp(2.2rem, 4vw, 3.65rem)' }}
            />

            <FadeSlideUp immediate ready={ready} delay={0.34} y={20}>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Partner with Agilavetri Groups to operate a structured Super Stockist or local
                Stockist franchise across India and the UAE. One unified partnership connects retail
                essentials, enterprise software, digital payments, gold jewellery, real estate,
                logistics, and intercity travel.
              </p>
            </FadeSlideUp>

            <FadeSlideUp immediate ready={ready} delay={0.44} y={20}>
              <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-4">
                <button
                  type="button"
                  onClick={onOpenInquiry}
                  className="group inline-flex items-center justify-center gap-2 bg-royal-700 hover:bg-royal-800 text-white font-semibold text-sm sm:text-base px-6 py-3.5 min-h-[48px] rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg shadow-sm"
                >
                  <span>Request Franchise Proposal</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>

                <a
                  href="#verticals"
                  className="group inline-flex items-center justify-center gap-2 bg-white hover:bg-royal-50 text-royal-900 border border-slate-300 hover:border-royal-400 font-semibold text-sm sm:text-base px-6 py-3.5 min-h-[48px] rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs"
                >
                  <LayoutGrid className="w-4 h-4 text-royal-700 transition-transform duration-200 group-hover:scale-110" />
                  <span>Explore 8 Verticals</span>
                </a>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200/90 flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600">
                <span className="font-semibold text-royal-950">Presence:</span>
                <span>Tamil Nadu</span>
                <span className="text-slate-300">&middot;</span>
                <span>Pondicherry</span>
                <span className="text-slate-300">&middot;</span>
                <span>Karnataka</span>
                <span className="text-slate-300">&middot;</span>
                <span>Andhra Pradesh</span>
                <span className="text-slate-300">&middot;</span>
                <span>Telangana</span>
                <span className="text-slate-300">&middot;</span>
                <span className="font-semibold text-royal-800">UAE</span>
              </div>
            </FadeSlideUp>
          </div>

          {/* Right Column: Interactive Network Visual synced to Selected Tier */}
          <FadeSlideUp immediate ready={ready} delay={0.22} y={24} scale className="lg:col-span-6">
            <div className="group rounded-2xl bg-royal-950 text-white border border-royal-900 stage-3d overflow-hidden">
              <div className="relative aspect-[16/10] w-full bg-royal-950 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedTier.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 1.03 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}
                    className="w-full h-full"
                  >
                    <Animated3DScene
                      src={selectedTier.image}
                      alt={selectedTier.alt}
                      scene="hero-network"
                      className="w-full h-full"
                      imgClassName="w-full h-full object-cover"
                      parallax
                      eager
                    />
                  </motion.div>
                </AnimatePresence>
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-royal-950 via-royal-950/65 to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 pointer-events-none">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
                      {selectedTier.label}
                    </p>
                    <p className="font-mono text-sm sm:text-base font-bold text-white tabular-nums mt-0.5">
                      {selectedTier.metric}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-blue-200/90 uppercase tracking-wider">
                    India &middot; UAE
                  </span>
                </div>
              </div>

              {/* Interactive Tier Inspector */}
              <div className="p-3.5 sm:p-5 bg-royal-950">
                <div
                  role="tablist"
                  aria-label="Agilavetri distribution network tiers"
                  className="grid grid-cols-3 gap-1.5 sm:gap-2"
                >
                  {NETWORK_TIERS.map((tier, idx) => {
                    const isSelected = tier.id === activeTier;
                    const Icon = idx === 0 ? Building2 : idx === 1 ? Layers : Store;
                    return (
                      <button
                        key={tier.id}
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        tabIndex={isSelected ? 0 : -1}
                        onClick={() => handleSelectTier(tier.id)}
                        onKeyDown={(event) => handleTabKeyDown(event, idx)}
                        className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-2.5 min-h-[48px] sm:min-h-[42px] rounded-lg border text-[11px] sm:text-sm font-semibold text-center leading-tight transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? 'bg-royal-700 text-white border-blue-400/70 shadow-sm'
                            : 'bg-white/[0.04] text-blue-100/80 border-white/10 hover:bg-white/[0.09] hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="sm:truncate">{tier.label}</span>
                      </button>
                    );
                  })}
                </div>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={selectedTier.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.22 }}
                    className="mt-3.5 text-xs sm:text-sm text-blue-100/85 leading-relaxed min-h-[40px]"
                  >
                    {selectedTier.detail}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </FadeSlideUp>
        </div>

        {/* Full-Width 4-Column Corporate Proof Band with Smooth Count-Up */}
        <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {HERO_METRICS.map((item, idx) => (
            <FadeSlideUp key={item.label} delay={idx * 0.07} y={16} scale>
              <div className="rounded-xl p-4 sm:p-5 bg-white/80 border border-slate-200/80 hover:border-royal-300 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm space-y-1">
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-royal-800 tracking-tight">
                  <AnimatedStat value={item.value} />
                </div>
                <div className="text-sm font-semibold text-slate-900">{item.label}</div>
                <div className="text-xs text-slate-500">{item.detail}</div>
              </div>
            </FadeSlideUp>
          ))}
        </div>
      </div>
    </section>
  );
}
