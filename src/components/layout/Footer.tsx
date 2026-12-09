import {
  ArrowUp,
  ArrowUpRight,
  Globe2,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
} from 'lucide-react';
import { BrandMark } from './Navbar';
import { BUSINESS_VERTICALS, COMPANY_PROFILE } from '../../data/agilavetriData';

interface FooterProps {
  onOpenInquiry: () => void;
  onSelectVertical: (verticalId: string) => void;
  onSelectUaePro: () => void;
}

export default function Footer({
  onOpenInquiry,
  onSelectVertical,
  onSelectUaePro,
}: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="bg-royal-950 text-white border-t border-royal-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-architectural-grid-dark pointer-events-none opacity-45" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          {/* Brand Summary & Direct Actions */}
          <div className="sm:col-span-2 lg:col-span-4">
            <a href="#top" className="group inline-flex items-center gap-3">
              <BrandMark inverted />
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                AVG One
              </span>
            </a>
            <p className="mt-4 text-sm text-blue-100/80 leading-relaxed max-w-sm">
              {COMPANY_PROFILE.legalName} &mdash; {COMPANY_PROFILE.subheadline}
            </p>
            <p className="mt-3 text-xs text-blue-200/75">
              {COMPANY_PROFILE.founderRole}: {COMPANY_PROFILE.founder} &middot; 85+ Branches Across
              India &amp; UAE
            </p>

            {/* Functional Corporate Contact Quick-Links */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenInquiry}
                className="group inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-white/10 hover:bg-white/16 border border-white/15 text-xs font-semibold text-white transition-all duration-200 cursor-pointer"
              >
                <MessageSquareText className="w-3.5 h-3.5 text-blue-300" />
                <span>Inquiries &amp; Support</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-blue-200 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={onSelectUaePro}
                className="group inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-white/[0.06] hover:bg-white/14 border border-white/12 text-xs font-semibold text-blue-100 hover:text-white transition-all duration-200 cursor-pointer"
              >
                <Globe2 className="w-3.5 h-3.5 text-blue-300" />
                <span>UAE PRO Desk</span>
              </button>
            </div>
          </div>

          {/* Navigation Mirror */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300 mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-blue-100/85">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('about')}
                  className="inline-block text-left hover:text-white hover:translate-x-0.5 transition-all duration-150 cursor-pointer"
                >
                  About Group
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('vision-mission')}
                  className="inline-block text-left hover:text-white hover:translate-x-0.5 transition-all duration-150 cursor-pointer"
                >
                  Vision &amp; Mission
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('verticals')}
                  className="inline-block text-left hover:text-white hover:translate-x-0.5 transition-all duration-150 cursor-pointer"
                >
                  8 Verticals Portfolio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('distribution')}
                  className="inline-block text-left hover:text-white hover:translate-x-0.5 transition-all duration-150 cursor-pointer"
                >
                  Distribution Model
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('branches')}
                  className="inline-block text-left hover:text-white hover:translate-x-0.5 transition-all duration-150 cursor-pointer"
                >
                  Branch Network
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenInquiry}
                  className="inline-block text-left hover:text-white hover:translate-x-0.5 transition-all duration-150 cursor-pointer"
                >
                  Partner &amp; Client Form
                </button>
              </li>
            </ul>
          </div>

          {/* Group Verticals — Each item jumps directly to its related content card */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300 mb-4">
              Included Verticals
            </h3>
            <ul className="grid grid-cols-1 gap-2 text-sm text-blue-100/85">
              {BUSINESS_VERTICALS.map((vertical) => (
                <li key={vertical.id}>
                  <button
                    type="button"
                    onClick={() => onSelectVertical(vertical.id)}
                    className="inline-block text-left hover:text-white hover:translate-x-0.5 transition-all duration-150 cursor-pointer"
                  >
                    {vertical.name}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onSelectUaePro}
                  className="inline-block text-left hover:text-white hover:translate-x-0.5 transition-all duration-150 cursor-pointer"
                >
                  AVG PRO Services (UAE)
                </button>
              </li>
            </ul>
          </div>

          {/* Corporate Office & Contact Details */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300 mb-4">
              Contact Us
            </h3>
            <ul className="space-y-4 text-sm text-blue-100/85">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-blue-300 mt-1 shrink-0" />
                <span className="leading-relaxed">
                  No. 24/2AA, Rasheedguda, Shamshabad, Rangareddy, Telangana - 501218
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-blue-300 shrink-0" />
                <a
                  href="tel:+9191871 12123"
                  className="hover:text-white transition-colors tabular-nums"
                >
                  91871 12123
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-blue-300 shrink-0" />
                <a
                  href="mailto:support@agilavetrigroups.com"
                  className="hover:text-white transition-colors break-all"
                >
                  support@agilavetrigroups.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-blue-200/75">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY_PROFILE.legalName} All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Stockist &amp; Super Stockist Network &middot; India &amp; UAE</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-blue-100 hover:text-white font-semibold transition-colors cursor-pointer"
              aria-label="Back to top"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
