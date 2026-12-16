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

function portalUnavailable(): never {
  throw new ApiError('Executive Portal is unavailable.', 503);
}

export async function fetchAdminAuthStatus(): Promise<AdminAuthStatus> {
  return portalUnavailable();
}

export async function setupInitialAdminCredentials(
  _userId: string,
  _password: string
): Promise<{ token: string; mode: string; userId: string }> {
  return portalUnavailable();
}

export async function loginAdmin(
  _userId: string,
  _password: string
): Promise<{ token: string; mode: string; userId: string }> {
  return portalUnavailable();
}

export async function logoutAdmin(_token: string): Promise<void> {
  portalUnavailable();
}

export async function changeAdminCredentials(
  _token: string,
  _currentPassword: string,
  _newPassword: string,
  _newUserId?: string
): Promise<{ ok: boolean; token: string; userId: string }> {
  return portalUnavailable();
}

export async function fetchAdminInquiries(
  _token: string
): Promise<{ records: InquiryRecord[]; userId: string }> {
  return portalUnavailable();
}

export async function updateAdminInquiryStatus(
  _token: string,
  _id: string,
  _status: InquiryStatus
): Promise<InquiryRecord[]> {
  return portalUnavailable();
}

export async function deleteAdminInquiry(
  _token: string,
  _id: string
): Promise<InquiryRecord[]> {
  return portalUnavailable();
}
