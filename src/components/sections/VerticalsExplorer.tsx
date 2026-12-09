import { useEffect, useState } from 'react';
import {
  ShoppingBag,
  Code2,
  CreditCard,
  Gem,
  Globe,
  Building2,
  Truck,
  Bus,
  Check,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { BUSINESS_VERTICALS } from '../../data/agilavetriData';
import type { VerticalCategory } from '../../types/agilavetri';
import {
  FadeSlideUp,
  PhotographicVisual,
  TextReveal,
} from '../ui/ScrollReveal';
import Animated3DScene, { type Scene3DType } from '../ui/Animated3DScene';

type CategoryFilter = 'All' | VerticalCategory;

const CATEGORY_TABS: CategoryFilter[] = [
  'All',
  'Retail & Supply',
  'Payments & Tech',
  'Property & Gold',
  'Travel & Logistics',
];

function getVerticalIcon(id: string) {
  switch (id) {
    case 'avg-mart':
      return ShoppingBag;
    case 'primetech':
      return Code2;
    case 'avg-pay':
      return CreditCard;
    case 'jewelleries':
      return Gem;
    case 'avg-global':
      return Globe;
    case 'promotors':
      return Building2;
    case 'avg-courier':
      return Truck;
    case 'avg-bus':
      return Bus;
    default:
      return Globe;
  }
}

interface VerticalsExplorerProps {
  focusedVertical?: { id: string; seq: number } | null;
  onOpenInquiry: () => void;
}

export default function VerticalsExplorer({
  focusedVertical,
  onOpenInquiry,
}: VerticalsExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  useEffect(() => {
    if (!focusedVertical) return;
    setSelectedCategory('All');
    setExpandedIds((prev) => ({ ...prev, [focusedVertical.id]: true }));
    setHighlightedId(focusedVertical.id);

    const scrollTimer = window.setTimeout(() => {
      const targetEl = document.getElementById(`vertical-${focusedVertical.id}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);

    const clearTimer = window.setTimeout(() => {
      setHighlightedId((current) => (current === focusedVertical.id ? null : current));
    }, 2600);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [focusedVertical]);

  const filteredVerticals =
    selectedCategory === 'All'
      ? BUSINESS_VERTICALS
      : BUSINESS_VERTICALS.filter((v) => v.category === selectedCategory);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="verticals"
      className="scroll-mt-20 py-14 sm:py-20 lg:py-28 bg-gradient-to-b from-royal-50/80 via-royal-50/40 to-white border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Category Filters */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <FadeSlideUp>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-700 mb-3">
                One Franchise &middot; Business Portfolio
              </p>
            </FadeSlideUp>
            <TextReveal
              as="h2"
              text="Eight Integrated Group Verticals Under One Partnership"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-royal-950"
            />
            <FadeSlideUp delay={0.12}>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                Explore every Agilavetri business vertical below. Each division combines structured
                partner support with dedicated Stockist and Super Stockist benefits across retail,
                technology, payments, jewellery, real estate, courier logistics, and travel.
              </p>
            </FadeSlideUp>
          </div>

          <FadeSlideUp delay={0.14}>
            <div
              role="tablist"
              aria-label="Filter business verticals by category"
              className="flex flex-wrap gap-2"
            >
              {CATEGORY_TABS.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2.5 min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-royal-800 text-white shadow-sm'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-royal-400 hover:text-royal-800 hover:-translate-y-0.5'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </FadeSlideUp>
        </div>

        {/* 8-Card Portfolio Grid: Selective 3D Isometric Float vs Authentic Editorial Photography */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {filteredVerticals.map((vertical, idx) => {
            const Icon = getVerticalIcon(vertical.id);
            const isExpanded = Boolean(expandedIds[vertical.id]);
            const visibleOfferings = isExpanded
              ? vertical.offerings
              : vertical.offerings.slice(0, 4);
            const hasMoreOfferings = vertical.offerings.length > 4;

            const isHighlighted = highlightedId === vertical.id;

            return (
              <FadeSlideUp key={vertical.id} delay={(idx % 2) * 0.08} scale>
                <article
                  id={`vertical-${vertical.id}`}
                  className={`scroll-mt-24 h-full group bg-white border rounded-2xl overflow-hidden card-3d flex flex-col transition-all duration-300 ${
                    isHighlighted
                      ? 'border-royal-600 ring-2 ring-royal-600/35 ring-offset-2 shadow-lg'
                      : 'border-slate-200/90 hover:border-royal-500/60'
                  }`}
                >
                  {/* Silky Continuous Flow for 3D Isometric Verticals & Editorial Photography */}
                  {vertical.visualStyle === 'isometric-3d' ? (
                    <Animated3DScene
                      src={vertical.imageUrl}
                      alt={vertical.imageAlt}
                      scene={vertical.id as Scene3DType}
                      flowDelay={-(idx * 2.2)}
                      className="aspect-[16/9] w-full bg-royal-50 border-b border-slate-100"
                    />
                  ) : (
                    <PhotographicVisual
                      src={vertical.imageUrl}
                      alt={vertical.imageAlt}
                      flowDelay={-(idx * 2.6)}
                      className="aspect-[16/9] w-full bg-slate-100 border-b border-slate-100"
                    />
                  )}

                  {/* Structured Content Directly Below Visual */}
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-royal-700">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{vertical.category}</span>
                          {vertical.status === 'Upcoming Project' && (
                            <>
                              <span className="text-slate-300">&middot;</span>
                              <span className="text-blue-600">Upcoming Rollout</span>
                            </>
                          )}
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-400">
                          {vertical.code}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl font-bold text-royal-950">
                        {vertical.name}
                      </h3>
                      <p className="text-sm font-semibold text-royal-700 mt-1">
                        {vertical.tagline}
                      </p>
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                        {vertical.description}
                      </p>

                      {/* Partner Tier Highlights */}
                      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="bg-royal-50/85 border border-blue-100 rounded-xl p-3.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Stockist Benefit
                          </p>
                          <p className="font-display text-sm font-bold text-royal-900 mt-1 tabular-nums">
                            {vertical.stockistBenefit}
                          </p>
                        </div>
                        <div className="bg-royal-950 text-white rounded-xl p-3.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                            Super Stockist Benefit
                          </p>
                          <p className="font-display text-sm font-bold text-white mt-1 tabular-nums">
                            {vertical.superStockistBenefit}
                          </p>
                        </div>
                      </div>

                      {/* Key Offerings List */}
                      <div className="mt-5 pt-5 border-t border-slate-100">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 mb-3">
                          Key Products &amp; Services
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {visibleOfferings.map((offering) => (
                            <div
                              key={offering}
                              className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                            >
                              <Check className="w-3.5 h-3.5 text-royal-700 mt-1 shrink-0" />
                              <span>{offering}</span>
                            </div>
                          ))}
                        </div>

                        {hasMoreOfferings && (
                          <button
                            type="button"
                            onClick={() => toggleExpanded(vertical.id)}
                            className="mt-3 inline-flex items-center gap-1 py-1 text-xs font-semibold text-royal-700 hover:text-royal-900 transition-colors cursor-pointer"
                          >
                            {isExpanded ? (
                              <>
                                <span>Show fewer offerings</span>
                                <ChevronUp className="w-3.5 h-3.5" />
                              </>
                            ) : (
                              <>
                                <span>+{vertical.offerings.length - 4} more offerings</span>
                                <ChevronDown className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {vertical.highlightNote}
                      </p>
                      <button
                        type="button"
                        onClick={onOpenInquiry}
                        className="group/link inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-royal-700 hover:text-royal-950 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <span>Partner</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </article>
              </FadeSlideUp>
            );
          })}
        </div>
      </div>
    </section>
  );
}
