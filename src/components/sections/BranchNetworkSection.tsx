import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MapPin, Building2, Globe2 } from 'lucide-react';
import { BRANCH_REGIONS, GROWTH_PILLARS } from '../../data/agilavetriData';
import { AnimatedStat, FadeSlideUp, TextReveal } from '../ui/ScrollReveal';

export default function BranchNetworkSection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeRegionId, setActiveRegionId] = useState<string>(BRANCH_REGIONS[0].id);

  const selectedRegion =
    BRANCH_REGIONS.find((r) => r.id === activeRegionId) ?? BRANCH_REGIONS[0];

  return (
    <section id="branches" className="scroll-mt-20 py-14 sm:py-20 lg:py-28 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
          <div className="lg:col-span-7">
            <FadeSlideUp>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-700 mb-3">
                Regional Footprint &amp; Expansion
              </p>
            </FadeSlideUp>
            <TextReveal
              as="h2"
              text="85+ Branches Across Five Indian States & the UAE"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-royal-950"
            />
          </div>
          <FadeSlideUp delay={0.12} className="lg:col-span-5">
            <p className="text-base text-slate-600 leading-relaxed">
              Wide branch coverage delivers faster regional stock coordination, closer partner
              relationships, and reliable local onboarding across South India and the United Arab
              Emirates.
            </p>
          </FadeSlideUp>
        </div>

        {/* Interactive Corridor Map + Regional Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <FadeSlideUp delay={0.08} className="lg:col-span-7">
            <div className="h-full bg-royal-950 rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden flex flex-col justify-between min-h-[380px] stage-3d">
              <div className="absolute inset-0 bg-architectural-grid-dark pointer-events-none" />

              <div className="relative flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
                    India &mdash; UAE Corridor
                  </p>
                  <h3 className="font-display text-xl font-bold text-white mt-0.5">
                    Interactive Branch Hub Map
                  </h3>
                </div>
                <div className="font-mono text-xs text-blue-200 tabular-nums">
                  <AnimatedStat value="85+" /> BRANCHES
                </div>
              </div>

              <div className="relative my-4 flex-1 flex items-center justify-center">
                <svg
                  viewBox="0 0 112 100"
                  className="w-full max-w-[520px] h-[220px] sm:h-[265px]"
                  role="img"
                  aria-label="Agilavetri regional branch hubs across South India and UAE"
                >
                  <path
                    d="M 61 78 Q 38 56 20 34"
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth="0.65"
                    strokeDasharray="2 2"
                    opacity="0.75"
                  />
                  <path
                    d="M 53 66 L 59 52 L 66 61 L 68 74 L 61 78 Z"
                    fill="rgba(47, 116, 240, 0.18)"
                    stroke="#93C5FD"
                    strokeWidth="0.55"
                  />
                  <line
                    x1="61"
                    y1="78"
                    x2="59"
                    y2="52"
                    stroke="#93C5FD"
                    strokeWidth="0.45"
                    opacity="0.55"
                  />
                  <line
                    x1="53"
                    y1="66"
                    x2="66"
                    y2="61"
                    stroke="#93C5FD"
                    strokeWidth="0.45"
                    opacity="0.55"
                  />

                  {BRANCH_REGIONS.map((region) => {
                    const isSelected = region.id === activeRegionId;
                    return (
                      <g
                        key={region.id}
                        onClick={() => setActiveRegionId(region.id)}
                        className="cursor-pointer"
                      >
                        {isSelected && (
                          <circle
                            cx={region.x}
                            cy={region.y}
                            r="4.8"
                            fill="rgba(96, 165, 250, 0.28)"
                          />
                        )}
                        <circle
                          cx={region.x}
                          cy={region.y}
                          r={isSelected ? '2.5' : '1.9'}
                          fill={isSelected ? '#FFFFFF' : '#60A5FA'}
                          stroke="#061739"
                          strokeWidth="0.6"
                        />
                        <text
                          x={region.country === 'UAE' ? region.x + 4 : region.x + 3.5}
                          y={region.y + 1}
                          fill={isSelected ? '#FFFFFF' : '#BFDBFE'}
                          fontSize={isSelected ? '3.5' : '3'}
                          fontWeight={isSelected ? '700' : '500'}
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {region.name === 'United Arab Emirates' ? 'UAE Hub' : region.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="relative bg-white/[0.08] border border-white/15 rounded-xl p-4 sm:p-5 min-h-[104px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedRegion.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.22 }}
                    className="flex items-start gap-3"
                  >
                    {selectedRegion.country === 'UAE' ? (
                      <Globe2 className="w-5 h-5 text-blue-300 mt-0.5 shrink-0" />
                    ) : (
                      <MapPin className="w-5 h-5 text-blue-300 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <div className="font-display font-bold text-base text-white">
                        {selectedRegion.name} &mdash; {selectedRegion.hubRole}
                      </div>
                      <p className="text-xs sm:text-sm text-blue-100/85 mt-1 leading-relaxed">
                        {selectedRegion.coverageNote}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </FadeSlideUp>

          {/* Right Regional Selector Grid */}
          <FadeSlideUp delay={0.14} className="lg:col-span-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 h-full">
              {BRANCH_REGIONS.map((region, idx) => {
                const isSelected = region.id === activeRegionId;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setActiveRegionId(region.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-royal-50 border-royal-600 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-royal-400'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-royal-800 text-white'
                            : 'bg-slate-100 text-royal-800'
                        }`}
                      >
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm sm:text-base text-royal-950 truncate">
                          {region.name}
                        </div>
                        <div className="text-xs text-slate-500 truncate">{region.hubRole}</div>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-royal-700 shrink-0">
                      0{idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </FadeSlideUp>
        </div>

        {/* 4 Growth Pillars */}
        <div className="mt-16 pt-12 border-t border-slate-200">
          <div className="mb-8">
            <FadeSlideUp>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-700">
                Network Growth Vision
              </p>
            </FadeSlideUp>
            <TextReveal
              as="h3"
              text="Build the Network. Build the Market. Build the Opportunity."
              className="font-display text-2xl sm:text-3xl font-bold text-royal-950 mt-1"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GROWTH_PILLARS.map((pillar, idx) => (
              <FadeSlideUp key={pillar.number} delay={idx * 0.06} scale>
                <div className="h-full bg-slate-50/90 border border-slate-200 hover:border-royal-300 rounded-2xl p-6 card-3d">
                  <span className="font-mono text-xs font-bold text-royal-700">
                    {pillar.number}
                  </span>
                  <h4 className="font-display text-lg font-bold text-royal-950 mt-2">
                    {pillar.title}
                  </h4>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </FadeSlideUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
