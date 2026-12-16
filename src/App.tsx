/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import SplashScreen from './components/layout/SplashScreen';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import InquiryPage from './components/sections/InquiryPage';
import type { PartnerType } from './components/sections/InquiryFormCard';
import { ScrollProgressBar } from './components/ui/ScrollReveal';
import HeroSection from './components/sections/HeroSection';
import CompanyAndEcosystem from './components/sections/CompanyAndEcosystem';
import VerticalsExplorer from './components/sections/VerticalsExplorer';
import DistributionModelSection from './components/sections/DistributionModelSection';
import BranchNetworkSection from './components/sections/BranchNetworkSection';

type ActiveView = 'site' | 'inquiry';

function detectActiveView(): ActiveView {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === '/inquiry' || path === '/join-us' || hash === '#inquiry' || hash === '#join-us') {
    return 'inquiry';
  }
  return 'site';
}

function detectInitialActiveView(): ActiveView {
  const navigationEntry = window.performance.getEntriesByType('navigation')[0] as
    | PerformanceNavigationTiming
    | undefined;

  if (
    navigationEntry?.type === 'reload' &&
    (window.location.pathname !== '/' || window.location.search || window.location.hash)
  ) {
    window.history.replaceState({}, '', '/');
    window.scrollTo(0, 0);
  }

  return detectActiveView();
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() => detectInitialActiveView());
  const [showSplash, setShowSplash] = useState<boolean>(() => activeView === 'site');
  const [inquiryPartnerType, setInquiryPartnerType] = useState<PartnerType>(
    'Super Stockist / Franchise Partner'
  );
  const [focusedVertical, setFocusedVertical] = useState<{ id: string; seq: number } | null>(null);
  const navigateToInquiry = useCallback((partnerType?: PartnerType) => {
    setInquiryPartnerType(partnerType ?? 'Super Stockist / Franchise Partner');
    if (window.location.pathname !== '/inquiry') {
      window.history.pushState({}, '', '/inquiry');
    }
    setActiveView('inquiry');
    setShowSplash(false);
    window.scrollTo({ top: 0 });
  }, []);

  const navigateToSite = useCallback(() => {
    if (
      window.location.pathname !== '/' ||
      window.location.hash === '#inquiry' ||
      window.location.hash === '#join-us'
    ) {
      window.history.pushState({}, '', '/');
    }
    setActiveView('site');
    window.scrollTo({ top: 0 });
  }, []);

  const handleSelectVertical = useCallback((verticalId: string) => {
    setFocusedVertical({ id: verticalId, seq: Date.now() });
  }, []);

  const handleSelectUaePro = useCallback(() => {
    const targetEl = document.getElementById('uae-pro');
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      const nextView = detectActiveView();
      setActiveView(nextView);
      if (nextView !== 'site') setShowSplash(false);
    };

    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {activeView === 'inquiry' ? (
        <InquiryPage
          initialMode="business"
          initialPartnerType={inquiryPartnerType}
          onBackToSite={navigateToSite}
        />
      ) : (
        <>
          {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
          <ScrollProgressBar />
          <div className="min-h-screen bg-white text-slate-900 flex flex-col">
            <Navbar onOpenInquiry={() => navigateToInquiry()} />
            <main className="flex-1 overflow-x-clip">
              <HeroSection ready={!showSplash} onOpenInquiry={() => navigateToInquiry()} />
              <CompanyAndEcosystem onOpenInquiry={navigateToInquiry} />
              <VerticalsExplorer
                focusedVertical={focusedVertical}
                onOpenInquiry={() => navigateToInquiry()}
              />
              <DistributionModelSection />
              <BranchNetworkSection />
            </main>
            <Footer
              onOpenInquiry={() => navigateToInquiry()}
              onSelectVertical={handleSelectVertical}
              onSelectUaePro={handleSelectUaePro}
            />
          </div>
        </>
      )}
    </MotionConfig>
  );
}
