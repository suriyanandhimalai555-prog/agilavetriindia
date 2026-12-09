import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  BriefcaseBusiness,
  MessageSquareText,
} from 'lucide-react';
import { BRANCH_REGIONS, BUSINESS_VERTICALS } from '../../data/agilavetriData';
import {
  submitBusinessInquiry,
  submitCustomerQuery,
  type InquiryCategory,
} from '../../services/inquiryStore';

export type PartnerType =
  | 'Super Stockist / Franchise Partner'
  | 'Local Stockist'
  | 'UAE PRO Services Client'
  | 'Business Idea / Collaboration';

const PARTNER_TYPES: PartnerType[] = [
  'Super Stockist / Franchise Partner',
  'Local Stockist',
  'UAE PRO Services Client',
  'Business Idea / Collaboration',
];

const CLIENT_TYPES = [
  'Existing Customer',
  'New Client Inquiry',
  'Product / Order Doubt',
  'Service & Support Question',
] as const;

const CUSTOMER_TOPICS = [
  'General Inquiry',
  ...BUSINESS_VERTICALS.map((v) => v.name),
  'Agilavetri AVG PRO Services (UAE)',
];

interface BusinessFormState {
  fullName: string;
  phone: string;
  email: string;
  partnerType: PartnerType;
  region: string;
  location: string;
  selectedVerticals: string[];
  notes: string;
}

interface CustomerFormState {
  fullName: string;
  phone: string;
  email: string;
  clientType: string;
  location: string;
  topic: string;
  subject: string;
  message: string;
}

const INITIAL_BUSINESS_FORM: BusinessFormState = {
  fullName: '',
  phone: '',
  email: '',
  partnerType: 'Super Stockist / Franchise Partner',
  region: 'Tamil Nadu',
  location: '',
  selectedVerticals: ['AVG Mart', 'Agilavetri Primetech Pvt. Ltd.'],
  notes: '',
};

const INITIAL_CUSTOMER_FORM: CustomerFormState = {
  fullName: '',
  phone: '',
  email: '',
  clientType: 'New Client Inquiry',
  location: '',
  topic: 'General Inquiry',
  subject: '',
  message: '',
};

interface InquiryFormCardProps {
  initialMode?: InquiryCategory;
  initialPartnerType?: PartnerType;
  onBackToSite?: () => void;
}

export default function InquiryFormCard({
  initialMode = 'business',
  initialPartnerType,
  onBackToSite,
}: InquiryFormCardProps) {
  const [activeMode, setActiveMode] = useState<InquiryCategory>(initialMode);
  const [businessForm, setBusinessForm] = useState<BusinessFormState>(() => ({
    ...INITIAL_BUSINESS_FORM,
    partnerType: initialPartnerType ?? INITIAL_BUSINESS_FORM.partnerType,
    region:
      initialPartnerType === 'UAE PRO Services Client'
        ? 'United Arab Emirates'
        : INITIAL_BUSINESS_FORM.region,
  }));
  const [customerForm, setCustomerForm] = useState<CustomerFormState>(INITIAL_CUSTOMER_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    ref: string;
    category: InquiryCategory;
    name: string;
    summary: string;
  } | null>(null);

  const switchMode = (mode: InquiryCategory) => {
    setActiveMode(mode);
    setErrors({});
    setSubmitError(null);
  };

  const toggleVertical = (name: string) => {
    const isSelected = businessForm.selectedVerticals.includes(name);
    setBusinessForm((prev) => {
      return {
        ...prev,
        selectedVerticals: isSelected
          ? prev.selectedVerticals.filter((item) => item !== name)
          : [...prev.selectedVerticals, name],
      };
    });
    if (!isSelected && errors.selectedVerticals) {
      setErrors((prev) => ({ ...prev, selectedVerticals: '' }));
    }
  };

  const validateBusiness = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (businessForm.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    const cleanPhone = businessForm.phone.replace(/[^\d+]/g, '');
    if (cleanPhone.length < 8) {
      nextErrors.phone = 'Please enter a valid contact phone number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessForm.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (businessForm.location.trim().length < 2) {
      nextErrors.location = 'Please specify your District, Taluk, or City.';
    }
    if (businessForm.selectedVerticals.length === 0) {
      nextErrors.selectedVerticals = 'Please select at least one vertical of interest.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateCustomer = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (customerForm.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    const cleanPhone = customerForm.phone.replace(/[^\d+]/g, '');
    if (cleanPhone.length < 8) {
      nextErrors.phone = 'Please enter a valid contact phone number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerForm.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (customerForm.location.trim().length < 2) {
      nextErrors.location = 'Please enter your city or location.';
    }
    if (customerForm.subject.trim().length < 3) {
      nextErrors.subject = 'Please enter a brief subject for your question.';
    }
    if (customerForm.message.trim().length < 8) {
      nextErrors.message = 'Please describe your question or doubt clearly.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (activeMode === 'business') {
      if (!validateBusiness()) return;
      setIsSubmitting(true);
      try {
        const saved = await submitBusinessInquiry({
          fullName: businessForm.fullName.trim(),
          phone: businessForm.phone.trim(),
          email: businessForm.email.trim(),
          partnerType: businessForm.partnerType,
          region: businessForm.region,
          location: businessForm.location.trim(),
          selectedVerticals: businessForm.selectedVerticals,
          notes: businessForm.notes.trim(),
        });
        setSubmittedInfo({
          ref: saved.referenceCode,
          category: 'business',
          name: saved.fullName,
          summary: `${saved.partnerType} · ${saved.location}, ${saved.region}`,
        });
      } catch (err) {
        setSubmitError(
          err instanceof Error ? err.message : 'Unable to submit right now. Please try again.'
        );
      } finally {
        setIsSubmitting(false);
      }
    } else {
      if (!validateCustomer()) return;
      setIsSubmitting(true);
      try {
        const saved = await submitCustomerQuery({
          fullName: customerForm.fullName.trim(),
          phone: customerForm.phone.trim(),
          email: customerForm.email.trim(),
          clientType: customerForm.clientType,
          location: customerForm.location.trim(),
          topic: customerForm.topic,
          subject: customerForm.subject.trim(),
          message: customerForm.message.trim(),
        });
        setSubmittedInfo({
          ref: saved.referenceCode,
          category: 'customer',
          name: saved.fullName,
          summary: `${saved.topic} · "${saved.subject}"`,
        });
      } catch (err) {
        setSubmitError(
          err instanceof Error ? err.message : 'Unable to submit right now. Please try again.'
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleReset = () => {
    setBusinessForm(INITIAL_BUSINESS_FORM);
    setCustomerForm(INITIAL_CUSTOMER_FORM);
    setErrors({});
    setSubmitError(null);
    setSubmittedInfo(null);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-8 lg:p-10 card-3d">
      {submittedInfo ? (
        <div className="py-8 text-center max-w-md mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-royal-50 text-royal-700 border border-blue-200 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <p className="mt-5 font-mono text-xs font-bold uppercase tracking-wider text-royal-700">
            Reference &middot; {submittedInfo.ref}
          </p>
          <h3 className="font-display text-2xl font-bold text-royal-950 mt-2">
            {submittedInfo.category === 'business'
              ? 'Business Inquiry Recorded'
              : 'Customer Query Recorded'}
          </h3>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            Thank you, <span className="font-semibold text-slate-900">{submittedInfo.name}</span>.
            Your submission has been logged under{' '}
            <span className="font-semibold text-royal-800">
              {submittedInfo.category === 'business'
                ? 'Business & Franchise Inquiries'
                : 'Customer Questions & Doubts'}
            </span>
            .
          </p>

          <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Summary
            </p>
            <p className="text-sm font-medium text-royal-900 mt-1">{submittedInfo.summary}</p>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold transition-colors cursor-pointer w-full sm:w-auto"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Submit Another Query</span>
            </button>
            {onBackToSite && (
              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-200 hover:border-royal-300 text-royal-900 text-sm font-semibold transition-colors cursor-pointer w-full sm:w-auto"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Website</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Dual-Mode Switcher (Side-by-side on both mobile and desktop) */}
          <div>
            <div
              role="tablist"
              aria-label="Choose inquiry type"
              className="grid grid-cols-2 gap-1.5 sm:gap-2.5 p-1.5 rounded-xl bg-royal-50 border border-blue-100"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'business'}
                onClick={() => switchMode('business')}
                className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2.5 sm:py-3 min-h-[44px] rounded-lg text-[11px] sm:text-sm font-semibold text-center leading-tight transition-all cursor-pointer ${
                  activeMode === 'business'
                    ? 'bg-royal-800 text-white shadow-sm'
                    : 'text-slate-700 hover:text-royal-900'
                }`}
              >
                <BriefcaseBusiness className="w-4 h-4 shrink-0" />
                <span>Business Idea &amp; Franchise</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'customer'}
                onClick={() => switchMode('customer')}
                className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2.5 sm:py-3 min-h-[44px] rounded-lg text-[11px] sm:text-sm font-semibold text-center leading-tight transition-all cursor-pointer ${
                  activeMode === 'customer'
                    ? 'bg-royal-800 text-white shadow-sm'
                    : 'text-slate-700 hover:text-royal-900'
                }`}
              >
                <MessageSquareText className="w-4 h-4 shrink-0" />
                <span>Customer / Client Doubt</span>
              </button>
            </div>
          </div>

          <div className="pb-4 border-b border-slate-100">
            <h2 className="font-display text-lg sm:text-xl font-bold text-royal-950">
              {activeMode === 'business'
                ? 'Business Opportunity & Partner Inquiry'
                : 'Customer / Client Questions & Doubts'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
              {activeMode === 'business'
                ? 'Interested in joining a vertical, Stockist hub, or sharing a business idea? Fill in the details below.'
                : 'Have a question or doubt about any Agilavetri product, service, or vertical? Raise it here.'}
            </p>
          </div>

          {activeMode === 'business' ? (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2.5">
                  Partnership / Business Role *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PARTNER_TYPES.map((role) => {
                    const active = businessForm.partnerType === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() =>
                          setBusinessForm((prev) => ({ ...prev, partnerType: role }))
                        }
                        className={`text-left px-4 py-3 min-h-[46px] rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-royal-800 text-white border-royal-800'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-royal-400'
                        }`}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="biz-full-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="biz-full-name"
                    type="text"
                    value={businessForm.fullName}
                    onChange={(e) => {
                      setBusinessForm((prev) => ({ ...prev, fullName: e.target.value }));
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                    }}
                    placeholder="Enter your full name"
                    className={`w-full rounded-lg border px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700 ${
                      errors.fullName ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="biz-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    id="biz-phone"
                    type="tel"
                    value={businessForm.phone}
                    onChange={(e) => {
                      setBusinessForm((prev) => ({ ...prev, phone: e.target.value }));
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                    placeholder="+91 98765 43210"
                    className={`w-full rounded-lg border px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700 ${
                      errors.phone ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="biz-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="biz-email"
                    type="email"
                    value={businessForm.email}
                    onChange={(e) => {
                      setBusinessForm((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="name@company.com"
                    className={`w-full rounded-lg border px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700 ${
                      errors.email ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label
                    htmlFor="biz-region"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    State / Region *
                  </label>
                  <select
                    id="biz-region"
                    value={businessForm.region}
                    onChange={(e) =>
                      setBusinessForm((prev) => ({ ...prev, region: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700"
                  >
                    {BRANCH_REGIONS.map((region) => (
                      <option key={region.id} value={region.name}>
                        {region.name}
                      </option>
                    ))}
                    <option value="Other Indian State">Other Indian State</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="biz-location"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Preferred District / Taluk / City *
                </label>
                <input
                  id="biz-location"
                  type="text"
                  value={businessForm.location}
                  onChange={(e) => {
                    setBusinessForm((prev) => ({ ...prev, location: e.target.value }));
                    if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
                  }}
                  placeholder="e.g., Coimbatore North Taluk, Chennai, Bengaluru, or Dubai"
                  className={`w-full rounded-lg border px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700 ${
                    errors.location ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                {errors.location && <p className="text-xs text-red-600 mt-1">{errors.location}</p>}
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2.5">
                  Verticals of Interest *
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {BUSINESS_VERTICALS.map((vertical) => {
                    const checked = businessForm.selectedVerticals.includes(vertical.name);
                    return (
                      <button
                        key={vertical.id}
                        type="button"
                        onClick={() => toggleVertical(vertical.name)}
                        className={`px-3 py-2.5 min-h-[40px] rounded-lg border text-xs font-medium text-left transition-colors cursor-pointer truncate ${
                          checked
                            ? 'bg-royal-50 border-royal-600 text-royal-900 font-semibold'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                        title={vertical.name}
                      >
                        {vertical.name.replace(' Pvt. Ltd.', '').replace('Agilavetri ', '')}
                      </button>
                    );
                  })}
                </div>
                {errors.selectedVerticals && (
                  <p className="text-xs text-red-600 mt-1">{errors.selectedVerticals}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="biz-notes"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Business Idea / Background Notes (Optional)
                </label>
                <textarea
                  id="biz-notes"
                  rows={3}
                  value={businessForm.notes}
                  onChange={(e) =>
                    setBusinessForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder="Share your business idea, shop space, storage capacity, or collaboration goals."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700 resize-none"
                />
              </div>

              {submitError && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 bg-royal-700 hover:bg-royal-800 disabled:opacity-60 text-white font-semibold text-sm sm:text-base px-6 py-3.5 min-h-[48px] rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                <span>
                  {isSubmitting ? 'Submitting Inquiry...' : 'Submit Business Inquiry'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2.5">
                  Customer / Client Category *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CLIENT_TYPES.map((type) => {
                    const active = customerForm.clientType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() =>
                          setCustomerForm((prev) => ({ ...prev, clientType: type }))
                        }
                        className={`text-left px-4 py-3 min-h-[46px] rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-royal-800 text-white border-royal-800'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-royal-400'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="cust-full-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="cust-full-name"
                    type="text"
                    value={customerForm.fullName}
                    onChange={(e) => {
                      setCustomerForm((prev) => ({ ...prev, fullName: e.target.value }));
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                    }}
                    placeholder="Enter your full name"
                    className={`w-full rounded-lg border px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700 ${
                      errors.fullName ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cust-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    value={customerForm.phone}
                    onChange={(e) => {
                      setCustomerForm((prev) => ({ ...prev, phone: e.target.value }));
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                    placeholder="+91 98765 43210"
                    className={`w-full rounded-lg border px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700 ${
                      errors.phone ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="cust-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="cust-email"
                    type="email"
                    value={customerForm.email}
                    onChange={(e) => {
                      setCustomerForm((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="name@example.com"
                    className={`w-full rounded-lg border px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700 ${
                      errors.email ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label
                    htmlFor="cust-location"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    City / Location *
                  </label>
                  <input
                    id="cust-location"
                    type="text"
                    value={customerForm.location}
                    onChange={(e) => {
                      setCustomerForm((prev) => ({ ...prev, location: e.target.value }));
                      if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
                    }}
                    placeholder="e.g., Chennai, Madurai, Hyderabad"
                    className={`w-full rounded-lg border px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700 ${
                      errors.location ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.location && (
                    <p className="text-xs text-red-600 mt-1">{errors.location}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="cust-topic"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Related Vertical / Topic *
                  </label>
                  <select
                    id="cust-topic"
                    value={customerForm.topic}
                    onChange={(e) =>
                      setCustomerForm((prev) => ({ ...prev, topic: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700"
                  >
                    {CUSTOMER_TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="cust-subject"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Question Subject *
                  </label>
                  <input
                    id="cust-subject"
                    type="text"
                    value={customerForm.subject}
                    onChange={(e) => {
                      setCustomerForm((prev) => ({ ...prev, subject: e.target.value }));
                      if (errors.subject) setErrors((prev) => ({ ...prev, subject: '' }));
                    }}
                    placeholder="Short title of your doubt"
                    className={`w-full rounded-lg border px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700 ${
                      errors.subject ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.subject && (
                    <p className="text-xs text-red-600 mt-1">{errors.subject}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="cust-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Your Question or Doubt *
                </label>
                <textarea
                  id="cust-message"
                  rows={4}
                  value={customerForm.message}
                  onChange={(e) => {
                    setCustomerForm((prev) => ({ ...prev, message: e.target.value }));
                    if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
                  }}
                  placeholder="Write your question, service doubt, or clarification request here..."
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700 resize-none ${
                    errors.message ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message}</p>}
              </div>

              {submitError && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 bg-royal-700 hover:bg-royal-800 disabled:opacity-60 text-white font-semibold text-sm sm:text-base px-6 py-3.5 min-h-[48px] rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                <span>
                  {isSubmitting ? 'Submitting Question...' : 'Submit Question / Doubt'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
}
