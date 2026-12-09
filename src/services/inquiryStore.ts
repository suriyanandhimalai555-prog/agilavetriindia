export type InquiryCategory = 'business' | 'customer';

export type InquiryStatus = 'New' | 'In Review' | 'Resolved';

export interface BaseInquiryRecord {
  id: string;
  referenceCode: string;
  category: InquiryCategory;
  fullName: string;
  phone: string;
  email: string;
  location: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface BusinessInquiryRecord extends BaseInquiryRecord {
  category: 'business';
  partnerType: string;
  region: string;
  selectedVerticals: string[];
  notes: string;
}

export interface CustomerQueryRecord extends BaseInquiryRecord {
  category: 'customer';
  clientType: string;
  topic: string;
  subject: string;
  message: string;
}

export type InquiryRecord = BusinessInquiryRecord | CustomerQueryRecord;

export interface AdminAuthStatus {
  configured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
}

export interface BusinessSubmissionReceipt {
  referenceCode: string;
  category: 'business';
  fullName: string;
  partnerType: string;
  region: string;
  location: string;
}

export interface CustomerSubmissionReceipt {
  referenceCode: string;
  category: 'customer';
  fullName: string;
  topic: string;
  subject: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }
  if (!res.ok) {
    const msg =
      payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
        ? payload.error
        : 'Request failed. Please try again.';
    throw new ApiError(msg, res.status);
  }
  return payload as T;
}

// ── Public Inquiry Submission ────────────────────────────────────────────────
export async function submitBusinessInquiry(
  payload: Omit<BusinessInquiryRecord, 'id' | 'referenceCode' | 'category' | 'status' | 'createdAt'>
): Promise<BusinessSubmissionReceipt> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category: 'business', ...payload }),
  });
  return parseJsonOrThrow<BusinessSubmissionReceipt>(res);
}

export async function submitCustomerQuery(
  payload: Omit<CustomerQueryRecord, 'id' | 'referenceCode' | 'category' | 'status' | 'createdAt'>
): Promise<CustomerSubmissionReceipt> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category: 'customer', ...payload }),
  });
  return parseJsonOrThrow<CustomerSubmissionReceipt>(res);
}

// ── Executive Portal Authentication API ──────────────────────────────────────
export async function fetchAdminAuthStatus(): Promise<AdminAuthStatus> {
  const res = await fetch('/api/admin/auth/status');
  return parseJsonOrThrow<AdminAuthStatus>(res);
}

export async function setupInitialAdminCredentials(
  userId: string,
  password: string
): Promise<{ token: string; mode: string; userId: string }> {
  const res = await fetch('/api/admin/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, password }),
  });
  return parseJsonOrThrow<{ token: string; mode: string; userId: string }>(res);
}

export async function loginAdmin(
  userId: string,
  password: string
): Promise<{ token: string; mode: string; userId: string }> {
  const res = await fetch('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, password }),
  });
  return parseJsonOrThrow<{ token: string; mode: string; userId: string }>(res);
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/admin/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function changeAdminCredentials(
  token: string,
  currentPassword: string,
  newPassword: string,
  newUserId?: string
): Promise<{ ok: boolean; token: string; userId: string }> {
  const res = await fetch('/api/admin/auth/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword, newUserId }),
  });
  return parseJsonOrThrow<{ ok: boolean; token: string; userId: string }>(res);
}

// ── Protected Executive Portal Inquiry Management API ────────────────────────
export async function fetchAdminInquiries(
  token: string
): Promise<{ records: InquiryRecord[]; userId: string }> {
  const res = await fetch('/api/admin/inquiries', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow<{ records: InquiryRecord[]; userId: string }>(res);
}

export async function updateAdminInquiryStatus(
  token: string,
  id: string,
  status: InquiryStatus
): Promise<InquiryRecord[]> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  const data = await parseJsonOrThrow<{ records: InquiryRecord[] }>(res);
  return data.records;
}

export async function deleteAdminInquiry(token: string, id: string): Promise<InquiryRecord[]> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseJsonOrThrow<{ records: InquiryRecord[] }>(res);
  return data.records;
}
