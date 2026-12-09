import { FadeSlideUp, TextReveal } from '../ui/ScrollReveal';
import InquiryFormCard from './InquiryFormCard';

export default function PartnerInquirySection() {
  return (
    <section id="partner-inquiry" className="scroll-mt-20 py-14 sm:py-20 lg:py-28 bg-royal-50/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Context */}
          <div className="lg:col-span-5">
            <FadeSlideUp>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal-700 mb-3">
                Connect With Agilavetri
              </p>
            </FadeSlideUp>
            <TextReveal
              as="h2"
              text="Join a Business Vertical or Ask a Question"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-royal-950 leading-tight"
            />
            <FadeSlideUp delay={0.12}>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Whether you want to partner in an Agilavetri business vertical, collaborate on a new
                business idea, or raise a customer question or doubt, choose the right tab below so
                your request reaches the dedicated desk immediately.
              </p>
            </FadeSlideUp>

            <div className="mt-8 space-y-4">
              <FadeSlideUp delay={0.14}>
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 card-3d">
                  <p className="font-mono text-xs font-bold text-royal-700">
                    01 &middot; BUSINESS &amp; PARTNERSHIP DESK
                  </p>
                  <h3 className="font-display font-bold text-base text-royal-950 mt-1">
                    Franchise, Stockist &amp; Business Ideas
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Apply for Super Stockist, Local Stockist, UAE PRO, or share a business idea to
                    be part of the Agilavetri ecosystem.
                  </p>
                </div>
              </FadeSlideUp>
              <FadeSlideUp delay={0.2}>
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 card-3d">
                  <p className="font-mono text-xs font-bold text-royal-700">
                    02 &middot; CUSTOMER &amp; CLIENT SUPPORT DESK
                  </p>
                  <h3 className="font-display font-bold text-base text-royal-950 mt-1">
                    Raise Questions, Doubts &amp; Clarifications
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Customers and clients can submit doubts on any vertical, product, order, or
                    service for prompt follow-up.
                  </p>
                </div>
              </FadeSlideUp>
              <FadeSlideUp delay={0.26}>
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 card-3d">
                  <p className="font-mono text-xs font-bold text-royal-700">
                    03 &middot; STRUCTURED ROUTING
                  </p>
                  <h3 className="font-display font-bold text-base text-royal-950 mt-1">
                    Tracked Separately for Faster Response
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Customer questions and business inquiries are logged in separate queues with
                    unique reference numbers.
                  </p>
                </div>
              </FadeSlideUp>
            </div>
          </div>

          {/* Right Dual-Mode Form Card */}
          <FadeSlideUp delay={0.14} className="lg:col-span-7">
            <InquiryFormCard />
          </FadeSlideUp>
        </div>
      </div>
    </section>
  );
}
