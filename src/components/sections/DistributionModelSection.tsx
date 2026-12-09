import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, Layers, MapPinned, Users } from 'lucide-react';
import {
  MEDIA_ASSETS,
  NETWORK_WORKFLOW,
  ROLE_DETAILS,
  SUPPLY_CHAIN_STAGES,
} from '../../data/agilavetriData';
import type { RoleDetail } from '../../types/agilavetri';
import {
  FadeSlideUp,
  PhotographicVisual,
  TextReveal,
} from '../ui/ScrollReveal';

export default function DistributionModelSection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeRoleId, setActiveRoleId] = useState<RoleDetail['id']>('super-stockist');

  const activeRole =
    ROLE_DETAILS.find((role) => role.id === activeRoleId) ?? ROLE_DETAILS[0];

  return (
    <section id="distribution" className="scroll-mt-20 py-14 sm:py-20 lg:py-28 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl">
          <FadeSlideUp>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-700 mb-3">
              Territory Structure &amp; Operations
            </p>
          </FadeSlideUp>
          <TextReveal
            as="h2"
            text="How the Stockist & Super Stockist Model Scales Locally"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-royal-950"
          />
          <FadeSlideUp delay={0.12}>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Every District and Taluk is organized into clear Panchayat zones—pairing local shop
              ownership with centralized Super Stockist inventory and field-level Sales Manager
              support.
            </p>
          </FadeSlideUp>
        </div>

        {/* Realistic Visual Comparison: Super Stockist Hub vs Local Stockist Storefront */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-7">
          <FadeSlideUp delay={0.06} scale>
            <div className="h-full group rounded-2xl overflow-hidden border border-slate-200/90 bg-white card-3d">
              <PhotographicVisual
                src={MEDIA_ASSETS.dist3DSuperStockist}
                alt="Regional wholesale distribution warehouse with stacked inventory pallets, logistics staff scanning cartons, and a delivery truck at the loading bay"
                className="aspect-[16/9] w-full bg-slate-100 border-b border-slate-100"
              />
              <div className="p-6 sm:p-7">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-royal-700">
                  Hub Operations &middot; Super Stockist
                </p>
                <h3 className="font-display text-xl font-bold text-royal-950 mt-1">
                  Central Taluk Inventory &amp; Replenishment
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Maintains primary regional stock across all assigned Panchayats and coordinates
                  scheduled deliveries directly to linked local Stockist storefronts.
                </p>
              </div>
            </div>
          </FadeSlideUp>

          <FadeSlideUp delay={0.14} scale>
            <div className="h-full group rounded-2xl overflow-hidden border border-slate-200/90 bg-white card-3d">
              <PhotographicVisual
                src={MEDIA_ASSETS.dist3DLocalStockist}
                alt="Welcoming South Indian neighborhood retail grocery store with well-stocked shelves and a local shopkeeper assisting customers at the billing counter"
                flowDelay={-5}
                className="aspect-[16/9] w-full bg-slate-100 border-b border-slate-100"
              />
              <div className="p-6 sm:p-7">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-royal-700">
                  Storefront Operations &middot; Local Stockist
                </p>
                <h3 className="font-display text-xl font-bold text-royal-950 mt-1">
                  Panchayat Retail &amp; Customer Experience
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Operates a clean neighborhood retail outlet stocking everyday essentials,
                  fulfilling local orders, and capturing recurring community demand.
                </p>
              </div>
            </div>
          </FadeSlideUp>
        </div>

        {/* 4-Stage Supply Flow */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SUPPLY_CHAIN_STAGES.map((item, idx) => (
            <FadeSlideUp key={item.stage} delay={idx * 0.06} scale>
              <div className="h-full relative bg-royal-50/65 border border-blue-100 hover:border-royal-300 rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-bold text-royal-700">
                      STAGE {item.stage}
                    </span>
                    {idx < SUPPLY_CHAIN_STAGES.length - 1 && (
                      <ArrowRight className="w-4 h-4 text-royal-500 hidden lg:block" />
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold text-royal-950">
                    {item.entity}
                  </h3>
                  <p className="text-xs font-semibold uppercase tracking-wider text-royal-700 mt-1">
                    {item.role}
                  </p>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            </FadeSlideUp>
          ))}
        </div>

        {/* Illustrative Taluk Territory Allocation + 5-Step Workflow */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <FadeSlideUp delay={0.06} className="lg:col-span-5">
            <div className="h-full bg-royal-950 text-white rounded-2xl p-7 sm:p-8 flex flex-col justify-between relative overflow-hidden stage-3d">
              <div className="absolute inset-0 bg-architectural-grid-dark pointer-events-none" />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
                  Illustrative Territory Allocation
                </p>
                <TextReveal
                  as="h3"
                  text="Single Taluk Hub Model"
                  className="font-display text-2xl font-bold text-white mt-2"
                />
                <p className="mt-3 text-sm text-blue-100/85 leading-relaxed">
                  Each Taluk territory is assigned to a dedicated Super Stockist partner who
                  coordinates product supply across onboarded Panchayat Stockist storefronts.
                </p>

                <div className="mt-7 space-y-4">
                  <div className="bg-white/[0.07] border border-white/15 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-lg bg-white text-royal-950 flex items-center justify-center shrink-0">
                      <MapPinned className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-display text-xl font-extrabold text-white tabular-nums">
                        1 Taluk &asymp; 50 Panchayats
                      </div>
                      <div className="text-xs text-blue-200/80">
                        Illustrative count; varies by regional Taluk boundaries
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/[0.07] border border-white/15 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-lg bg-royal-700 text-white flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-display text-xl font-extrabold text-white">
                        1 Assigned Super Stockist
                      </div>
                      <div className="text-xs text-blue-200/80">
                        Central hub holding primary inventory for linked shops
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/[0.07] border border-white/15 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-lg bg-royal-700 text-white flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-display text-xl font-extrabold text-white">
                        Company Sales Manager Support
                      </div>
                      <div className="text-xs text-blue-200/80">
                        Field visits to onboard local Stockists across the territory
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <p className="relative mt-6 pt-4 border-t border-white/15 text-xs text-blue-200/75">
                Actual Panchayat counts and shop onboarding timelines depend on local Taluk size and
                market demand.
              </p>
            </div>
          </FadeSlideUp>

          <FadeSlideUp delay={0.14} className="lg:col-span-7">
            <div className="h-full bg-slate-50 border border-slate-200 rounded-2xl p-7 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-700">
                End-to-End Network Workflow
              </p>
              <TextReveal
                as="h3"
                text="From Corporate Lead Generation to Daily Order Flow"
                className="font-display text-2xl font-bold text-royal-950 mt-1.5 mb-6"
              />

              <ol className="space-y-4">
                {NETWORK_WORKFLOW.map((item) => (
                  <li
                    key={item.step}
                    className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 flex items-start gap-4"
                  >
                    <span className="font-mono text-sm font-bold text-royal-700 bg-royal-50 border border-blue-100 w-10 h-10 rounded-lg flex items-center justify-center shrink-0 tabular-nums">
                      {item.step}
                    </span>
                    <div>
                      <h4 className="font-display font-bold text-base text-royal-950">
                        {item.title}
                      </h4>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </FadeSlideUp>
        </div>

        {/* Interactive Roles & Responsibilities Matrix */}
        <FadeSlideUp delay={0.08} className="mt-14">
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white card-3d">
            <div className="p-6 sm:p-8 bg-royal-50/70 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-700">
                  Clear Accountability
                </p>
                <TextReveal
                  as="h3"
                  text="Role Responsibilities Across the Network"
                  className="font-display text-2xl font-bold text-royal-950 mt-1"
                />
              </div>

              <div role="tablist" aria-label="Select partner role" className="flex flex-wrap gap-2">
                {ROLE_DETAILS.map((role) => {
                  const isActive = role.id === activeRoleId;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveRoleId(role.id)}
                      className={`px-4 py-2.5 min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-royal-800 text-white shadow-sm'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-royal-400 hover:text-royal-800'
                      }`}
                    >
                      {role.id === 'super-stockist'
                        ? 'Super Stockist'
                        : role.id === 'stockist'
                          ? 'Local Stockist'
                          : 'Sales Manager'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-6 sm:p-8 lg:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRole.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                    <div>
                      <h4 className="font-display text-xl sm:text-2xl font-bold text-royal-950">
                        {activeRole.title}
                      </h4>
                      <p className="text-sm text-slate-500 mt-1">{activeRole.subtitle}</p>
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-royal-800 bg-royal-50 border border-blue-100 rounded-lg px-4 py-2.5">
                      {activeRole.benefitHeadline}
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeRole.responsibilities.map((point) => (
                      <div
                        key={point}
                        className="flex items-start gap-3 p-4 rounded-xl bg-slate-50/80 border border-slate-200/70 hover:border-royal-200 transition-colors"
                      >
                        <CheckCircle2 className="w-5 h-5 text-royal-700 mt-0.5 shrink-0" />
                        <span className="text-sm text-slate-700 leading-relaxed">{point}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </FadeSlideUp>
      </div>
    </section>
  );
}
