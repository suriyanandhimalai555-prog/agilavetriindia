import { ArrowLeft } from 'lucide-react';
import { BrandMark } from '../layout/Navbar';
import InquiryFormCard, { type PartnerType } from './InquiryFormCard';
import type { InquiryCategory } from '../../services/inquiryStore';

interface InquiryPageProps {
  initialMode?: InquiryCategory;
  initialPartnerType?: PartnerType;
  onBackToSite: () => void;
}

/**
 * Dedicated standalone inquiry page triggered by "Join Us", "Inquiries & Support",
 * and "Inquire About UAE PRO Services".
 * Shows only a minimal return header and the exact dual-mode Business / Customer form card
 * cleanly centered across both mobile and desktop viewports.
 */
export default function InquiryPage({
  initialMode = 'business',
  initialPartnerType,
  onBackToSite,
}: InquiryPageProps) {
  return (
    <div className="min-h-screen bg-royal-50/70 text-slate-900 flex flex-col">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-3xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center gap-2 sm:gap-3 group cursor-pointer focus:outline-none"
            aria-label="Return to Agilavetri Home"
          >
            <BrandMark />
            <span className="font-display text-sm sm:text-lg font-extrabold tracking-tight text-royal-950 whitespace-nowrap">
              AGILAVETRI
            </span>
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 hover:border-royal-300 bg-white hover:bg-royal-50 text-xs sm:text-sm font-semibold text-royal-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 text-royal-700" />
            <span>Back to Website</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10">
        <InquiryFormCard
          key={initialPartnerType ?? 'default'}
          initialMode={initialMode}
          initialPartnerType={initialPartnerType}
          onBackToSite={onBackToSite}
        />
      </main>
    </div>
  );
}
