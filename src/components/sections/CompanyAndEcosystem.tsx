import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Compass,
  Cpu,
  Gem,
  Globe2,
  HardHat,
  HeartHandshake,
  ShieldCheck,
  Target,
} from 'lucide-react';
import {
  COMPANY_PROFILE,
  ECOSYSTEM_SECTORS,
  MEDIA_ASSETS,
  UAE_PRO_SERVICES,
  VISION_MISSION,
} from '../../data/agilavetriData';
import {
  FadeSlideUp,
  PhotographicVisual,
  TextReveal,
} from '../ui/ScrollReveal';
import type { PartnerType } from './InquiryFormCard';

function getSectorIcon(num: string) {
  switch (num) {
    case '01':
      return Building2;
    case '02':
      return HardHat;
    case '03':
      return Gem;
    case '04':
      return Cpu;
    default:
      return HeartHandshake;
  }
}

interface CompanyAndEcosystemProps {
  onOpenInquiry: (partnerType?: PartnerType) => void;
}

export default function CompanyAndEcosystem({ onOpenInquiry }: CompanyAndEcosystemProps) {
  return (
    <section id="about" className="scroll-mt-20 py-14 sm:py-20 lg:py-28 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Founder Profile & 3D Isometric Corporate Campus */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <FadeSlideUp>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-700 mb-3">
                About Agilavetri Groups
              </p>
            </FadeSlideUp>
            <TextReveal
              as="h2"
              text="Structured systems built for enduring regional commerce."
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-royal-950 leading-tight"
            />
            <FadeSlideUp delay={0.14}>
              <p className="mt-5 text-base text-slate-600 leading-relaxed">
                {COMPANY_PROFILE.overview}
              </p>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                {COMPANY_PROFILE.mission}
              </p>
            </FadeSlideUp>
          </div>

          {/* Founder & Corporate Philosophy Card + Leadership Portrait */}
          <FadeSlideUp delay={0.16} scale className="lg:col-span-7">
            <div className="group h-full bg-royal-50/75 border border-blue-100 rounded-2xl overflow-hidden card-3d flex flex-col">
              <div className="relative aspect-[3/2] w-full bg-slate-900 border-b border-blue-100 overflow-hidden">
                <PhotographicVisual
                  src="https://agilavetrigroups.com/gallery/2.jpg"
                  alt="Mr. Agilan Vasudevan, Founder & Managing Director of Agilavetri Groups, with family leadership"
                  className="w-full h-full"
                  imgClassName="!object-[50%_18%]"
                />
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-blue-200/70">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-royal-700">
                      Leadership &amp; Foundation
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-royal-950 mt-1">
                      {COMPANY_PROFILE.founder}
                    </h3>
                    <p className="text-sm font-medium text-slate-600 mt-0.5">
                      {COMPANY_PROFILE.founderRole}, Agilavetri Groups
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-royal-800 uppercase tracking-wider shrink-0">
                    <ShieldCheck className="w-4 h-4 text-royal-700" />
                    <span>Ethical Corporate Governance</span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {COMPANY_PROFILE.philosophy.map((principle, index) => (
                    <div
                      key={principle}
                      className="flex items-start gap-3 bg-white border border-slate-200/80 hover:border-royal-300 rounded-xl p-4 transition-colors duration-200"
                    >
                      <span className="font-mono text-xs font-bold text-royal-700 mt-0.5 tabular-nums">
                        0{index + 1}
                      </span>
                      <span className="text-sm font-semibold text-slate-800 leading-snug">
                        {principle}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </FadeSlideUp>
        </div>

        {/* Dedicated Vision & Mission Section (Linked from Navbar "Vision") */}
        <div
          id="vision-mission"
          className="scroll-mt-24 mt-20 pt-16 border-t border-slate-200/80"
        >
          <div className="max-w-2xl mb-10">
            <FadeSlideUp>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-700 mb-2">
                Purpose &amp; Direction
              </p>
            </FadeSlideUp>
            <TextReveal
              as="h3"
              text="Our Vision & Mission"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-royal-950"
            />
            <FadeSlideUp delay={0.12}>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                Guided by integrity, unity, leadership training, and structured local distribution
                across every district we serve.
              </p>
            </FadeSlideUp>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            {/* Vision Card — Royal Blue Executive Surface */}
            <FadeSlideUp delay={0.08} scale>
              <div className="h-full rounded-2xl bg-royal-950 text-white p-7 sm:p-9 border border-royal-900 stage-3d relative overflow-hidden flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1">
                <div className="absolute inset-0 bg-architectural-grid-dark pointer-events-none" />
                <div className="relative">
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 text-blue-300 flex items-center justify-center">
                      <Compass className="w-6 h-6" />
                    </div>
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">
                      01 &middot; OUR VISION
                    </span>
                  </div>

                  <TextReveal
                    as="h4"
                    text={VISION_MISSION.visionHeadline}
                    className="font-display text-2xl font-bold text-white leading-snug"
                  />
                  <p className="mt-4 text-sm sm:text-base text-blue-100/85 leading-relaxed">
                    {VISION_MISSION.visionStatement}
                  </p>
                </div>

                <ul className="relative mt-7 pt-6 border-t border-white/15 space-y-3">
                  {VISION_MISSION.visionPillars.map((pillar) => (
                    <li key={pillar} className="flex items-start gap-2.5 text-sm text-blue-100">
                      <CheckCircle2 className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                      <span>{pillar}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </FadeSlideUp>

            {/* Mission Card — Crisp White & Cobalt Surface */}
            <FadeSlideUp delay={0.16} scale>
              <div className="h-full rounded-2xl bg-royal-50/70 text-slate-900 p-7 sm:p-9 border border-blue-200/80 card-3d flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-royal-800 text-white flex items-center justify-center shadow-sm">
                      <Target className="w-6 h-6" />
                    </div>
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-royal-700">
                      02 &middot; OUR MISSION
                    </span>
                  </div>

                  <TextReveal
                    as="h4"
                    text={VISION_MISSION.missionHeadline}
                    className="font-display text-2xl font-bold text-royal-950 leading-snug"
                  />
                  <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {VISION_MISSION.missionStatement}
                  </p>
                </div>

                <ul className="mt-7 pt-6 border-t border-blue-200/70 space-y-3">
                  {VISION_MISSION.missionPillars.map((pillar) => (
                    <li key={pillar} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-royal-700 mt-0.5 shrink-0" />
                      <span>{pillar}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </FadeSlideUp>
          </div>
        </div>

        {/* Asymmetric 5-Sector Business Ecosystem Bento */}
        <div className="mt-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <FadeSlideUp>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-700 mb-2">
                  Business Ecosystem
                </p>
              </FadeSlideUp>
              <TextReveal
                as="h3"
                text="Five Core Pillars Across Commercial & Community Sectors"
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-royal-950"
              />
            </div>
            <FadeSlideUp delay={0.1}>
              <p className="text-sm text-slate-500 max-w-md">
                Each sector operates under unified Agilavetri standards to support sustainable local
                enterprise and reliable customer delivery.
              </p>
            </FadeSlideUp>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            {ECOSYSTEM_SECTORS.map((sector, idx) => {
              const spanClass = idx < 2 ? 'md:col-span-3' : 'md:col-span-2';
              const Icon = getSectorIcon(sector.number);
              return (
                <FadeSlideUp key={sector.number} delay={idx * 0.06} scale className={spanClass}>
                  <article className="group h-full bg-white border border-slate-200/90 hover:border-royal-500/60 rounded-2xl p-6 card-3d flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-royal-700 to-royal-900 text-white flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-mono text-xs font-bold text-royal-700 tracking-wider">
                          {sector.number}
                        </span>
                      </div>
                      <h4 className="font-display text-xl font-bold text-royal-950">
                        {sector.title}
                      </h4>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                        {sector.summary}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-royal-800">
                      {sector.highlights.map((item, i) => (
                        <span key={item} className="inline-flex items-center gap-2">
                          {i > 0 && <span className="text-slate-300">&middot;</span>}
                          <span>{item}</span>
                        </span>
                      ))}
                    </div>
                  </article>
                </FadeSlideUp>
              );
            })}
          </div>
        </div>

        {/* UAE AVG PRO Services Spotlight — Authentic Editorial Dubai Photography */}
        <FadeSlideUp delay={0.1} scale className="mt-20">
          <div
            id="uae-pro"
            className="scroll-mt-24 group rounded-2xl bg-royal-950 text-white overflow-hidden border border-royal-900 stage-3d"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 relative flex flex-col justify-between bg-royal-950">
                <div className="aspect-[16/10] lg:aspect-auto lg:h-68 w-full overflow-hidden relative bg-royal-900">
                  <PhotographicVisual
                    src={UAE_PRO_SERVICES.imageUrl}
                    alt={UAE_PRO_SERVICES.imageAlt}
                    className="w-full h-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-royal-950 via-royal-950/30 to-transparent pointer-events-none" />
                </div>

                <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between bg-royal-950">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-blue-300 mb-3">
                      <Globe2 className="w-4 h-4" />
                      <span>{UAE_PRO_SERVICES.location}</span>
                    </div>
                    <TextReveal
                      as="h3"
                      text={UAE_PRO_SERVICES.brand}
                      className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight"
                    />
                    <p className="mt-3 text-base text-blue-100/90 leading-relaxed">
                      {UAE_PRO_SERVICES.tagline}
                    </p>

                    <div className="mt-6 space-y-2.5">
                      {UAE_PRO_SERVICES.pillars.map((pillar) => (
                        <div key={pillar} className="flex items-center gap-2.5 text-sm text-blue-100">
                          <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                          <span>{pillar}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() => onOpenInquiry('UAE PRO Services Client')}
                      className="group/cta inline-flex items-center gap-2 bg-white hover:bg-blue-50 text-royal-950 font-semibold text-sm px-5 py-3 min-h-[44px] rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
                    >
                      <span>Inquire About UAE PRO Services</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 p-7 sm:p-10 bg-royal-950 border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col justify-center">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300 mb-5">
                  End-to-End Business Setup &amp; Government Documentation
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {UAE_PRO_SERVICES.services.map((service) => (
                    <div
                      key={service.number}
                      className="bg-white/[0.05] border border-white/12 rounded-xl p-5 hover:bg-white/[0.09] hover:border-blue-400/40 transition-all duration-200 hover:-translate-y-0.5"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-display text-base font-bold text-white">
                          {service.title}
                        </h4>
                        <span className="font-mono text-xs text-blue-300/80">
                          {service.number}
                        </span>
                      </div>
                      <p className="text-sm text-blue-100/80 leading-relaxed">
                        {service.scope}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </FadeSlideUp>
      </div>
    </section>
  );
}
