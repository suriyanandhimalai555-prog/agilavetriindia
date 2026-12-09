import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BriefcaseBusiness,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Lock,
  LogOut,
  MessageSquareText,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { BrandMark } from '../layout/Navbar';
import {
  ApiError,
  changeAdminCredentials,
  deleteAdminInquiry,
  fetchAdminAuthStatus,
  fetchAdminInquiries,
  loginAdmin,
  logoutAdmin,
  setupInitialAdminCredentials,
  updateAdminInquiryStatus,
  type AdminAuthStatus,
  type BusinessInquiryRecord,
  type CustomerQueryRecord,
  type InquiryCategory,
  type InquiryRecord,
  type InquiryStatus,
} from '../../services/inquiryStore';
import {
  exportBusinessInquiriesExcel,
  exportCombinedSeparateSheetsExcel,
  exportCustomerQueriesExcel,
} from '../../services/excelExport';

interface AdminPortalPageProps {
  authToken: string | null;
  onAuthTokenChange: (token: string | null) => void;
  onBackToSite: () => void;
}

const STATUS_OPTIONS: InquiryStatus[] = ['New', 'In Review', 'Resolved'];

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminPortalPage({
  authToken,
  onAuthTokenChange,
  onBackToSite,
}: AdminPortalPageProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [signedInUserId, setSignedInUserId] = useState('');

  // Login / First-time setup form state (both User ID & Password)
  const [userIdInput, setUserIdInput] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [records, setRecords] = useState<InquiryRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [recordsError, setRecordsError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<InquiryCategory>('customer');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | InquiryStatus>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  // Change Credentials modal state
  const [changePwOpen, setChangePwOpen] = useState(false);
  const [newUserId, setNewUserId] = useState('');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmNewPw, setConfirmNewPw] = useState('');
  const [showChangePw, setShowChangePw] = useState(false);
  const [changePwSubmitting, setChangePwSubmitting] = useState(false);
  const [changePwError, setChangePwError] = useState<string | null>(null);
  const [changePwSuccess, setChangePwSuccess] = useState<string | null>(null);

  const loadAuthStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const status = await fetchAdminAuthStatus();
      setAuthStatus(status);
    } catch {
      setAuthError('Unable to reach the Executive Portal authentication service.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const loadRecords = useCallback(
    async (token: string) => {
      setLoadingRecords(true);
      setRecordsError(null);
      try {
        const data = await fetchAdminInquiries(token);
        setRecords(data.records);
        if (data.userId) setSignedInUserId(data.userId);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          onAuthTokenChange(null);
          setSignedInUserId('');
          setAuthError('Your session expired. Please sign in again.');
          return;
        }
        setRecordsError(
          err instanceof Error ? err.message : 'Unable to load inquiries right now.'
        );
      } finally {
        setLoadingRecords(false);
      }
    },
    [onAuthTokenChange]
  );

  useEffect(() => {
    void loadAuthStatus();
  }, [loadAuthStatus]);

  useEffect(() => {
    if (authToken) {
      void loadRecords(authToken);
    } else {
      setRecords([]);
    }
  }, [authToken, loadRecords]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const cleanUserId = userIdInput.trim();
    const isSetup = authStatus?.mode === 'unclaimed';

    if (cleanUserId.length < 3) {
      setAuthError('Please enter a User ID (at least 3 characters).');
      return;
    }

    if (isSetup) {
      if (!/^[a-zA-Z0-9._@-]+$/.test(cleanUserId)) {
        setAuthError(
          'User ID can only contain letters, numbers, dots, underscores, hyphens, or @.'
        );
        return;
      }
      if (password.trim().length < 8) {
        setAuthError('Please choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    } else if (!password.trim()) {
      setAuthError('Please enter your password.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const result = isSetup
        ? await setupInitialAdminCredentials(cleanUserId, password)
        : await loginAdmin(cleanUserId, password);
      setUserIdInput('');
      setPassword('');
      setConfirmPassword('');
      setSignedInUserId(result.userId);
      onAuthTokenChange(result.token);
      setAuthStatus({ configured: true, mode: result.mode as AdminAuthStatus['mode'] });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      try {
        await logoutAdmin(authToken);
      } catch {
        // Clear local memory token even if server already expired it
      }
    }
    onAuthTokenChange(null);
    setSignedInUserId('');
    setRecords([]);
    setConfirmDeleteId(null);
    setChangePwOpen(false);
  };

  const openChangePasswordModal = () => {
    setNewUserId(signedInUserId);
    setCurrentPw('');
    setNewPw('');
    setConfirmNewPw('');
    setChangePwError(null);
    setChangePwSuccess(null);
    setChangePwOpen(true);
  };

  const handleChangePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setChangePwError(null);
    setChangePwSuccess(null);

    const trimmedNewUserId = newUserId.trim();
    if (trimmedNewUserId.length < 3 || !/^[a-zA-Z0-9._@-]+$/.test(trimmedNewUserId)) {
      setChangePwError(
        'User ID must be 3–64 characters using letters, numbers, dots, underscores, hyphens, or @.'
      );
      return;
    }
    if (!currentPw.trim()) {
      setChangePwError('Please enter your current password.');
      return;
    }
    if (newPw.trim().length < 8) {
      setChangePwError('New password must be at least 8 characters long.');
      return;
    }
    if (newPw !== confirmNewPw) {
      setChangePwError('New password and confirmation do not match.');
      return;
    }

    setChangePwSubmitting(true);
    try {
      const res = await changeAdminCredentials(authToken, currentPw, newPw, trimmedNewUserId);
      onAuthTokenChange(res.token);
      setSignedInUserId(res.userId);
      setCurrentPw('');
      setNewPw('');
      setConfirmNewPw('');
      setChangePwSuccess(
        'Executive login credentials updated successfully. All other sessions were signed out.'
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 401 && err.message.includes('Session')) {
        onAuthTokenChange(null);
        setSignedInUserId('');
        setChangePwOpen(false);
        setAuthError('Your session expired. Please sign in again.');
        return;
      }
      setChangePwError(err instanceof Error ? err.message : 'Unable to update credentials.');
    } finally {
      setChangePwSubmitting(false);
    }
  };

  const customerQueries = useMemo(
    () => records.filter((r): r is CustomerQueryRecord => r.category === 'customer'),
    [records]
  );

  const businessInquiries = useMemo(
    () => records.filter((r): r is BusinessInquiryRecord => r.category === 'business'),
    [records]
  );

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customerQueries.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [customerQueries, searchQuery, statusFilter]);

  const filteredBusiness = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return businessInquiries.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.partnerType.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.selectedVerticals.join(' ').toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });
  }, [businessInquiries, searchQuery, statusFilter]);

  const notifyExport = (message: string) => {
    setExportFeedback(message);
    window.setTimeout(() => setExportFeedback(null), 3200);
  };

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    if (!authToken) return;
    try {
      const updated = await updateAdminInquiryStatus(authToken, id, nextStatus);
      setRecords(updated);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onAuthTokenChange(null);
        setSignedInUserId('');
        setAuthError('Your session expired. Please sign in again.');
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!authToken) return;
    try {
      const updated = await deleteAdminInquiry(authToken, id);
      setRecords(updated);
      setConfirmDeleteId(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onAuthTokenChange(null);
        setSignedInUserId('');
        setAuthError('Your session expired. Please sign in again.');
      }
    }
  };

  const handleExportCustomers = () => {
    exportCustomerQueriesExcel(customerQueries);
    notifyExport(`Exported ${customerQueries.length} customer query record(s) to Excel (.xlsx).`);
  };

  const handleExportBusiness = () => {
    exportBusinessInquiriesExcel(businessInquiries);
    notifyExport(`Exported ${businessInquiries.length} business inquiry record(s) to Excel (.xlsx).`);
  };

  const handleExportBoth = () => {
    exportCombinedSeparateSheetsExcel(customerQueries, businessInquiries);
    notifyExport('Exported combined Excel workbook with 2 separate sheets (.xlsx).');
  };

  // ── Unauthenticated View: User ID + Password Login or First-Time Setup ─────
  if (!authToken) {
    const isSetup = authStatus?.mode === 'unclaimed';

    return (
      <div className="min-h-screen bg-royal-950 flex flex-col">
        <header className="px-5 sm:px-8 py-5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <BrandMark inverted />
            <div>
              <p className="font-display text-sm sm:text-base font-extrabold tracking-tight text-white">
                AGILAVETRI
              </p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-blue-300">
                Executive Portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-blue-200 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-7 sm:p-9">
            <div className="w-12 h-12 rounded-xl bg-royal-50 border border-blue-100 text-royal-800 flex items-center justify-center mb-5">
              {isSetup ? <KeyRound className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
            </div>

            {statusLoading ? (
              <div className="py-8 text-center">
                <p className="text-sm font-medium text-slate-600">Checking portal access...</p>
              </div>
            ) : (
              <>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-royal-700">
                  {isSetup ? 'First-Time Executive Setup' : 'Authorized Personnel Only'}
                </p>
                <h1 className="font-display text-2xl font-bold text-royal-950 mt-1">
                  {isSetup ? 'Create Executive Login' : 'Executive Portal Sign In'}
                </h1>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {isSetup
                    ? 'Set your User ID and Password once to secure the Executive Portal. You will use both to view customer doubts, business inquiries, and Excel reports.'
                    : 'Enter your Agilavetri User ID and Password to review submitted queries and export separate Excel reports.'}
                </p>

                <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="portal-user-id"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      User ID *
                    </label>
                    <div className="relative">
                      <UserRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="portal-user-id"
                        type="text"
                        value={userIdInput}
                        onChange={(e) => {
                          setUserIdInput(e.target.value);
                          if (authError) setAuthError(null);
                        }}
                        autoComplete="username"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        placeholder={isSetup ? 'e.g., agilavetri_md or your email' : 'Enter your User ID'}
                        className="w-full rounded-lg border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="portal-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      {isSetup ? 'Create Password *' : 'Password *'}
                    </label>
                    <div className="relative">
                      <input
                        id="portal-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (authError) setAuthError(null);
                        }}
                        autoComplete={isSetup ? 'new-password' : 'current-password'}
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        placeholder={isSetup ? 'Minimum 8 characters' : 'Enter your password'}
                        className="w-full rounded-lg border border-slate-300 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isSetup && (
                    <div>
                      <label
                        htmlFor="portal-confirm-password"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                      >
                        Confirm Password *
                      </label>
                      <input
                        id="portal-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (authError) setAuthError(null);
                        }}
                        autoComplete="new-password"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        placeholder="Re-enter your password"
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700"
                      />
                    </div>
                  )}

                  {authError && (
                    <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700 space-y-1">
                      <p>{authError}</p>
                      {authStatus?.mode === 'env' && (
                        <p className="text-red-600/90 font-normal">
                          Sign-in currently uses the <code className="font-mono font-semibold">ADMIN_USER_ID</code> and{' '}
                          <code className="font-mono font-semibold">ADMIN_PASSCODE</code> saved in Settings &rarr; Secrets.
                          Check or update them there if you changed your password earlier.
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 bg-royal-700 hover:bg-royal-800 disabled:opacity-60 text-white font-semibold text-sm px-5 py-3 rounded-lg transition-colors shadow-sm cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {authSubmitting
                        ? 'Verifying...'
                        : isSetup
                          ? 'Save Credentials & Enter Portal'
                          : 'Sign In to Executive Portal'}
                    </span>
                  </button>
                </form>
              </>
            )}
          </div>
        </main>
      </div>
    );
  }

  // ── Authenticated Executive Portal Dashboard ────────────────────────────────
  const newCount = records.filter((r) => r.status === 'New').length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Corporate Header */}
      <header className="bg-royal-950 text-white px-5 sm:px-8 py-4 border-b border-royal-900 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <BrandMark inverted />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-300">
                Agilavetri Executive Portal
                {signedInUserId ? ` · ${signedInUserId}` : ''}
              </p>
              <h1 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                Queries &amp; Business Inquiries Desk
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadRecords(authToken)}
              disabled={loadingRecords}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${loadingRecords ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={openChangePasswordModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>Change Password</span>
            </button>

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Website</span>
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-royal-700 hover:bg-royal-600 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* KPI Summary Strip + Separate Excel Export Actions */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-royal-50/70 border border-blue-100 rounded-xl px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Total Submissions
              </p>
              <p className="font-mono text-2xl font-bold text-royal-950 tabular-nums mt-0.5">
                {records.length}
              </p>
            </div>
            <div className="bg-royal-50/70 border border-blue-100 rounded-xl px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Customer Doubts
              </p>
              <p className="font-mono text-2xl font-bold text-royal-800 tabular-nums mt-0.5">
                {customerQueries.length}
              </p>
            </div>
            <div className="bg-royal-50/70 border border-blue-100 rounded-xl px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Business Inquiries
              </p>
              <p className="font-mono text-2xl font-bold text-royal-800 tabular-nums mt-0.5">
                {businessInquiries.length}
              </p>
            </div>
            <div className="bg-royal-50/70 border border-blue-100 rounded-xl px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                New / Pending
              </p>
              <p className="font-mono text-2xl font-bold text-blue-700 tabular-nums mt-0.5">
                {newCount}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleExportCustomers}
                className="inline-flex items-center gap-2 bg-royal-700 hover:bg-royal-800 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Customer Queries (.xlsx)</span>
              </button>

              <button
                type="button"
                onClick={handleExportBusiness}
                className="inline-flex items-center gap-2 bg-royal-950 hover:bg-royal-900 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Business Inquiries (.xlsx)</span>
              </button>

              <button
                type="button"
                onClick={handleExportBoth}
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-royal-900 border border-slate-300 text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-royal-700" />
                <span>Combined 2-Sheet Workbook (.xlsx)</span>
              </button>
            </div>

            {exportFeedback && (
              <span className="text-xs font-semibold text-royal-800">{exportFeedback}</span>
            )}
          </div>
        </section>

        {/* Category Tabs + Search / Status Filter */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div role="tablist" aria-label="Query category tabs" className="flex flex-wrap gap-2">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'customer'}
                onClick={() => setActiveTab('customer')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'customer'
                    ? 'bg-royal-800 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                <MessageSquareText className="w-4 h-4" />
                <span>Customer Queries ({customerQueries.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'business'}
                onClick={() => setActiveTab('business')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'business'
                    ? 'bg-royal-800 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                <BriefcaseBusiness className="w-4 h-4" />
                <span>Business Inquiries ({businessInquiries.length})</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, ref, city, topic..."
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/20 focus:border-royal-700"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | InquiryStatus)}
                aria-label="Filter by status"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-royal-600/20 focus:border-royal-700"
              >
                <option value="All">All Statuses</option>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-5 sm:p-6 bg-slate-50/70">
            {recordsError && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {recordsError}
              </div>
            )}

            {loadingRecords && records.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                Loading inquiries...
              </div>
            ) : activeTab === 'customer' ? (
              filteredCustomers.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                  <MessageSquareText className="w-8 h-8 text-royal-600 mx-auto mb-3" />
                  <h2 className="font-display text-lg font-bold text-royal-950">
                    No Customer Questions Yet
                  </h2>
                  <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                    Customer and client doubts submitted on the website will appear here and can be
                    exported separately to Excel.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredCustomers.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                          <span className="font-mono font-bold text-royal-800">
                            {item.referenceCode}
                          </span>
                          <span className="text-slate-300">&middot;</span>
                          <span className="font-semibold text-slate-700">{item.clientType}</span>
                          <span className="text-slate-300">&middot;</span>
                          <span className="text-royal-700 font-semibold">{item.topic}</span>
                          <span className="text-slate-300">&middot;</span>
                          <span className="text-slate-500">{formatDate(item.createdAt)}</span>
                        </div>

                        <h3 className="font-display text-base font-bold text-royal-950">
                          {item.subject}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                          {item.message}
                        </p>

                        <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                          <span className="font-semibold text-slate-900">{item.fullName}</span>
                          <span>{item.phone}</span>
                          <span>{item.email}</span>
                          <span>{item.location}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            void handleStatusChange(item.id, e.target.value as InquiryStatus)
                          }
                          aria-label={`Update status for ${item.referenceCode}`}
                          className="rounded-lg border border-slate-300 bg-royal-50/70 px-3 py-1.5 text-xs font-semibold text-royal-900 focus:outline-none focus:border-royal-700"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {confirmDeleteId === item.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDelete(item.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
                            aria-label={`Delete ${item.referenceCode}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : filteredBusiness.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                <BriefcaseBusiness className="w-8 h-8 text-royal-600 mx-auto mb-3" />
                <h2 className="font-display text-lg font-bold text-royal-950">
                  No Business Inquiries Yet
                </h2>
                <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  Franchise, Stockist, Super Stockist, and business idea submissions will appear
                  here separately and can be exported directly to Excel.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBusiness.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span className="font-mono font-bold text-royal-800">
                          {item.referenceCode}
                        </span>
                        <span className="text-slate-300">&middot;</span>
                        <span className="font-semibold text-royal-700">{item.partnerType}</span>
                        <span className="text-slate-300">&middot;</span>
                        <span className="text-slate-600">
                          {item.location}, {item.region}
                        </span>
                        <span className="text-slate-300">&middot;</span>
                        <span className="text-slate-500">{formatDate(item.createdAt)}</span>
                      </div>

                      <h3 className="font-display text-base font-bold text-royal-950">
                        {item.fullName}
                      </h3>

                      {item.selectedVerticals.length > 0 && (
                        <p className="text-xs font-medium text-royal-800">
                          Verticals: {item.selectedVerticals.join(' · ')}
                        </p>
                      )}

                      {item.notes && (
                        <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap pt-0.5">
                          {item.notes}
                        </p>
                      )}

                      <div className="pt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span>{item.phone}</span>
                        <span>{item.email}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          void handleStatusChange(item.id, e.target.value as InquiryStatus)
                        }
                        aria-label={`Update status for ${item.referenceCode}`}
                        className="rounded-lg border border-slate-300 bg-royal-50/70 px-3 py-1.5 text-xs font-semibold text-royal-900 focus:outline-none focus:border-royal-700"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      {confirmDeleteId === item.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDelete(item.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
                          aria-label={`Delete ${item.referenceCode}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Update Credentials / Change Password Modal */}
      {changePwOpen && (
        <div
          className="fixed inset-0 z-50 bg-royal-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Update Executive Login Credentials"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="bg-royal-950 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-blue-300" />
                <h2 className="font-display text-base font-bold">Update User ID &amp; Password</h2>
              </div>
              <button
                type="button"
                onClick={() => setChangePwOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="update-portal-userid"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    User ID *
                  </label>
                  <input
                    id="update-portal-userid"
                    type="text"
                    value={newUserId}
                    onChange={(e) => {
                      setNewUserId(e.target.value);
                      if (changePwError) setChangePwError(null);
                    }}
                    autoComplete="username"
                    placeholder="Enter User ID"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="current-portal-pw"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Current Password *
                  </label>
                  <input
                    id="current-portal-pw"
                    type={showChangePw ? 'text' : 'password'}
                    value={currentPw}
                    onChange={(e) => {
                      setCurrentPw(e.target.value);
                      if (changePwError) setChangePwError(null);
                    }}
                    autoComplete="current-password"
                    placeholder="Enter current password"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-portal-pw"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    New Password *
                  </label>
                  <input
                    id="new-portal-pw"
                    type={showChangePw ? 'text' : 'password'}
                    value={newPw}
                    onChange={(e) => {
                      setNewPw(e.target.value);
                      if (changePwError) setChangePwError(null);
                    }}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirm-new-portal-pw"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Confirm New Password *
                  </label>
                  <input
                    id="confirm-new-portal-pw"
                    type={showChangePw ? 'text' : 'password'}
                    value={confirmNewPw}
                    onChange={(e) => {
                      setConfirmNewPw(e.target.value);
                      if (changePwError) setChangePwError(null);
                    }}
                    autoComplete="new-password"
                    placeholder="Re-enter new password"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-600/25 focus:border-royal-700"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showChangePw}
                    onChange={(e) => setShowChangePw(e.target.checked)}
                    className="rounded border-slate-300 text-royal-700 focus:ring-royal-600"
                  />
                  <span>Show passwords</span>
                </label>

                {changePwError && (
                  <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {changePwError}
                  </div>
                )}

                {changePwSuccess && (
                  <div className="rounded-lg bg-royal-50 border border-blue-200 px-3.5 py-2.5 text-xs font-medium text-royal-900 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-royal-700 shrink-0 mt-0.5" />
                    <span>{changePwSuccess}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setChangePwOpen(false)}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={changePwSubmitting}
                    className="px-5 py-2.5 rounded-lg bg-royal-700 hover:bg-royal-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    {changePwSubmitting ? 'Updating...' : 'Update Credentials'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
