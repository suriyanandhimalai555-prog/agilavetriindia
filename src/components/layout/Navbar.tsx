import { useState, useEffect, type MouseEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, X, ArrowUpRight, Lock } from 'lucide-react';

const NAV_LINKS = [
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Vision', href: '#vision-mission', id: 'vision-mission' },
  { label: 'Verticals', href: '#verticals', id: 'verticals' },
  { label: 'Distribution', href: '#distribution', id: 'distribution' },
  { label: 'Branches', href: '#branches', id: 'branches' },
];

export const BRAND_LOGO_URL = 'https://agilavetrigroups.com/web.png';

export function BrandMark({ inverted = false }: { inverted?: boolean }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg shrink-0 overflow-hidden transition-transform duration-200 group-hover:scale-[1.03] ${
        inverted ? 'bg-white px-2 py-1 shadow-sm' : ''
      }`}
    >
      <img
        src={BRAND_LOGO_URL}
        alt="Agilavetri India Pvt. Ltd. Logo"
        referrerPolicy="no-referrer"
        className="h-8 sm:h-10 w-auto object-contain"
      />
    </span>
  );
}

interface NavbarProps {
  onOpenAdmin: () => void;
  onOpenInquiry: () => void;
}

export default function Navbar({ onOpenAdmin, onOpenInquiry }: NavbarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.05, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  const scrollToTarget = (e: MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    setMobileOpen(false);
    if (targetId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.requestAnimationFrame(() => {
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleAdminClick = () => {
    setMobileOpen(false);
    onOpenAdmin();
  };

  const handleInquiryClick = () => {
    setMobileOpen(false);
    onOpenInquiry();
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_4px_20px_rgba(11,37,89,0.07)]'
          : 'bg-white/98 border-b border-slate-200/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Single-line brand lockup */}
        <a
          href="#top"
          onClick={(e) => scrollToTarget(e, 'top')}
          className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0 group focus:outline-none"
          aria-label="Agilavetri Home"
        >
          <BrandMark />
          <span className="font-display text-sm sm:text-xl font-extrabold tracking-tight text-royal-950 whitespace-nowrap">
            AVG One
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links with scroll-spy & hover underline */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => scrollToTarget(e, link.id)}
                data-active={isActive ? 'true' : 'false'}
                className={`nav-link-underline text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 ${
                  isActive
                    ? 'text-royal-800 font-semibold'
                    : 'text-slate-600 hover:text-royal-700'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Login & Join Us CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handleAdminClick}
            className="inline-flex items-center gap-1.5 bg-royal-50 hover:bg-blue-100 text-royal-900 border border-blue-200/90 text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 sm:py-2.5 min-h-[40px] rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-royal-700 shrink-0" />
            <span>Login</span>
          </button>

          <button
            type="button"
            onClick={handleInquiryClick}
            className="group hidden sm:inline-flex items-center gap-1.5 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold px-4 lg:px-5 py-2.5 min-h-[42px] rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
          >
            <span>Join Us</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-royal-50 hover:border-blue-200 hover:text-royal-800 transition-colors cursor-pointer shrink-0"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Overlay Mobile Drawer (does not shift document flow; backdrop closes on tap) */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
              className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-40 bg-royal-950/35 backdrop-blur-[2px]"
            />

            <motion.div
              key="mobile-drawer"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-slate-200 bg-white px-4 pt-3 pb-6 shadow-2xl"
            >
              <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
                {NAV_LINKS.map((link) => {
                  const isActive = activeSection === link.id;
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(e) => scrollToTarget(e, link.id)}
                      className={`px-3.5 py-3 min-h-[46px] flex items-center justify-between rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-royal-50 text-royal-800 font-semibold'
                          : 'text-slate-700 hover:bg-royal-50 hover:text-royal-800'
                      }`}
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-50" />
                    </a>
                  );
                })}
                <div className="pt-3 mt-2 border-t border-slate-100 space-y-2.5">
                  <button
                    type="button"
                    onClick={handleAdminClick}
                    className="flex items-center justify-center gap-2 w-full min-h-[48px] bg-royal-50 hover:bg-blue-100 text-royal-900 border border-blue-200 text-sm font-semibold px-4 py-3 rounded-lg transition-colors cursor-pointer"
                  >
                    <Lock className="w-4 h-4 text-royal-700" />
                    <span>Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleInquiryClick}
                    className="flex items-center justify-center gap-2 w-full min-h-[48px] bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold px-4 py-3 rounded-lg transition-colors shadow-sm cursor-pointer"
                  >
                    <span>Join Us</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
