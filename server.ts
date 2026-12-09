import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';

type InquiryCategory = 'business' | 'customer';
type InquiryStatus = 'New' | 'In Review' | 'Resolved';

interface BaseInquiryRecord {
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

interface BusinessInquiryRecord extends BaseInquiryRecord {
  category: 'business';
  partnerType: string;
  region: string;
  selectedVerticals: string[];
  notes: string;
}

interface CustomerQueryRecord extends BaseInquiryRecord {
  category: 'customer';
  clientType: string;
  topic: string;
  subject: string;
  message: string;
}

type InquiryRecord = BusinessInquiryRecord | CustomerQueryRecord;

interface StoredAdminCredential {
  userId: string;
  salt: string;
  hash: string;
  envFingerprint?: string;
  createdAt: string;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Server-only storage directory outside public/ and dist/
const DATA_DIR = path.resolve(process.cwd(), 'data');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');

const ALLOWED_STATUSES: ReadonlySet<InquiryStatus> = new Set([
  'New',
  'In Review',
  'Resolved',
]);

// Server-side in-memory session store: token -> expiresAt (ms)
const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
const activeSessions = new Map<string, number>();

// Lightweight in-memory rate limiter for auth endpoints
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 12;
const authAttempts = new Map<string, { count: number; resetAt: number }>();

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFileAtomic(filePath: string, data: unknown): void {
  ensureDataDir();
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempPath, filePath);
}

function getEnvUserId(): string {
  return (process.env.ADMIN_USER_ID || '').trim();
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function isValidUserId(value: string): boolean {
  return value.length >= 3 && value.length <= 64 && /^[a-zA-Z0-9._@-]+$/.test(value);
}

function getEnvFingerprint(): string {
  const userId = getEnvUserId();
  const passcode = getEnvPasscode();
  if (!userId || !passcode) return '';
  return crypto.createHash('sha256').update(`${userId}\0${passcode}`).digest('hex');
}

function getClaimedCredential(): StoredAdminCredential | null {
  const cred = readJsonFile<Partial<StoredAdminCredential> | null>(ADMIN_AUTH_FILE, null);
  if (
    !cred ||
    typeof cred.userId !== 'string' ||
    cred.userId.trim().length < 3 ||
    typeof cred.salt !== 'string' ||
    typeof cred.hash !== 'string'
  ) {
    return null;
  }
  return {
    userId: cred.userId.trim(),
    salt: cred.salt,
    hash: cred.hash,
    envFingerprint: typeof cred.envFingerprint === 'string' ? cred.envFingerprint : undefined,
    createdAt: typeof cred.createdAt === 'string' ? cred.createdAt : new Date().toISOString(),
  };
}

function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  const envFp = getEnvFingerprint();
  const cred = getClaimedCredential();
  if (envFp.length > 0) {
    if (cred && cred.envFingerprint === envFp) return 'claimed';
    return 'env';
  }
  if (cred) return 'claimed';
  return 'unclaimed';
}

function getActiveUserId(): string {
  if (getAuthMode() === 'env') return getEnvUserId();
  return getClaimedCredential()?.userId || '';
}

function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordAgainstHash(password: string, salt: string, expectedHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyConstantTimeString(input: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function createSessionToken(): string {
  const now = Date.now();
  // Prune expired sessions
  for (const [token, expiresAt] of activeSessions.entries()) {
    if (expiresAt <= now) activeSessions.delete(token);
  }
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, now + SESSION_TTL_MS);
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const expiresAt = activeSessions.get(token);
  if (!expiresAt || expiresAt <= Date.now()) {
    if (expiresAt) activeSessions.delete(token);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  // Sliding expiration refresh
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  next();
}

function checkAuthRateLimit(req: Request, res: Response): boolean {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = authAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    authAttempts.set(key, { count: 1, resetAt: now + AUTH_WINDOW_MS });
    return true;
  }
  if (entry.count >= AUTH_MAX_ATTEMPTS) {
    res.status(429).json({ error: 'Too many sign-in attempts. Please try again later.' });
    return false;
  }
  entry.count += 1;
  return true;
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function loadInquiriesFromDisk(): InquiryRecord[] {
  const list = readJsonFile<unknown>(INQUIRIES_FILE, []);
  return Array.isArray(list) ? (list as InquiryRecord[]) : [];
}

function saveInquiriesToDisk(records: InquiryRecord[]): void {
  writeJsonFileAtomic(INQUIRIES_FILE, records);
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // ── Public Inquiry Submission Endpoint ──────────────────────────────────────
  app.post('/api/inquiries', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const category = body.category;
    const fullName = cleanText(body.fullName, 120);
    const phone = cleanText(body.phone, 32);
    const email = cleanText(body.email, 254);
    const location = cleanText(body.location, 140);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (phone.replace(/[^\d+]/g, '').length < 8) {
      res.status(400).json({ error: 'Please enter a valid contact phone number.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (location.length < 2) {
      res.status(400).json({ error: 'Please enter your location.' });
      return;
    }

    const existing = loadInquiriesFromDisk();

    if (category === 'business') {
      const partnerType = cleanText(body.partnerType, 100) || 'Super Stockist / Franchise Partner';
      const region = cleanText(body.region, 80) || 'Tamil Nadu';
      const rawVerticals = Array.isArray(body.selectedVerticals) ? body.selectedVerticals : [];
      const selectedVerticals = rawVerticals
        .filter((v): v is string => typeof v === 'string')
        .map((v) => v.trim().slice(0, 80))
        .filter(Boolean)
        .slice(0, 12);
      const notes = cleanText(body.notes, 2000);

      const record: BusinessInquiryRecord = {
        id: crypto.randomUUID(),
        referenceCode: `AVG-BIZ-${crypto.randomInt(100000, 999999)}`,
        category: 'business',
        fullName,
        phone,
        email,
        location,
        partnerType,
        region,
        selectedVerticals,
        notes,
        status: 'New',
        createdAt: new Date().toISOString(),
      };

      saveInquiriesToDisk([record, ...existing]);
      res.status(201).json({
        referenceCode: record.referenceCode,
        category: record.category,
        fullName: record.fullName,
        partnerType: record.partnerType,
        region: record.region,
        location: record.location,
      });
      return;
    }

    if (category === 'customer') {
      const clientType = cleanText(body.clientType, 80) || 'New Client Inquiry';
      const topic = cleanText(body.topic, 120) || 'General Inquiry';
      const subject = cleanText(body.subject, 180);
      const message = cleanText(body.message, 3000);

      if (subject.length < 3) {
        res.status(400).json({ error: 'Please enter a brief subject for your question.' });
        return;
      }
      if (message.length < 8) {
        res.status(400).json({ error: 'Please describe your question or doubt clearly.' });
        return;
      }

      const record: CustomerQueryRecord = {
        id: crypto.randomUUID(),
        referenceCode: `AVG-QRY-${crypto.randomInt(100000, 999999)}`,
        category: 'customer',
        fullName,
        phone,
        email,
        location,
        clientType,
        topic,
        subject,
        message,
        status: 'New',
        createdAt: new Date().toISOString(),
      };

      saveInquiriesToDisk([record, ...existing]);
      res.status(201).json({
        referenceCode: record.referenceCode,
        category: record.category,
        fullName: record.fullName,
        topic: record.topic,
        subject: record.subject,
      });
      return;
    }

    res.status(400).json({ error: 'Unsupported inquiry category.' });
  });

  // ── Executive Portal Authentication Endpoints ───────────────────────────────
  app.get('/api/admin/auth/status', (_req: Request, res: Response) => {
    const mode = getAuthMode();
    res.json({
      configured: mode !== 'unclaimed',
      mode,
    });
  });

  // One-time bootstrap route for first-run User ID + Password setup when env credentials are unset
  app.post('/api/admin/auth/setup', (req: Request, res: Response) => {
    if (!checkAuthRateLimit(req, res)) return;

    const mode = getAuthMode();
    if (mode !== 'unclaimed') {
      res.status(403).json({
        error: 'Portal credentials are already configured. Please sign in with your User ID and password.',
      });
      return;
    }

    const body = req.body as { userId?: unknown; password?: unknown } | undefined;
    const userId = typeof body?.userId === 'string' ? body.userId.trim() : '';
    const password = typeof body?.password === 'string' ? body.password.trim() : '';

    if (!isValidUserId(userId)) {
      res.status(400).json({
        error:
          'User ID must be 3–64 characters and use only letters, numbers, dots, underscores, hyphens, or @.',
      });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const credential: StoredAdminCredential = {
      userId,
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };

    try {
      ensureDataDir();
      // If a legacy password-only file without userId exists, replace it atomically once;
      // otherwise enforce exclusive creation with flag: 'wx'.
      const existingRaw = readJsonFile<Partial<StoredAdminCredential> | null>(ADMIN_AUTH_FILE, null);
      if (existingRaw && typeof existingRaw.userId === 'string' && existingRaw.userId.trim().length >= 3) {
        res.status(403).json({
          error: 'Portal credentials are already configured. Please sign in with your User ID and password.',
        });
        return;
      }
      if (existingRaw) {
        writeJsonFileAtomic(ADMIN_AUTH_FILE, credential);
      } else {
        fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(credential, null, 2), {
          encoding: 'utf8',
          mode: 0o600,
          flag: 'wx',
        });
      }
    } catch (err) {
      const code = err && typeof err === 'object' && 'code' in err ? err.code : null;
      if (code === 'EEXIST') {
        res.status(403).json({
          error: 'Portal credentials are already configured. Please sign in with your User ID and password.',
        });
        return;
      }
      res.status(500).json({ error: 'Unable to save portal credentials.' });
      return;
    }

    const token = createSessionToken();
    res.status(201).json({ token, mode: 'claimed', userId: credential.userId });
  });

  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    if (!checkAuthRateLimit(req, res)) return;

    const mode = getAuthMode();
    if (mode === 'unclaimed') {
      res.status(409).json({
        error: 'Portal credentials are not set up yet. Please complete first-time setup.',
      });
      return;
    }

    const body = req.body as { userId?: unknown; password?: unknown } | undefined;
    const userId = typeof body?.userId === 'string' ? body.userId.trim() : '';
    const password = typeof body?.password === 'string' ? body.password.trim() : '';

    if (!userId || !password) {
      res.status(400).json({ error: 'Please enter both your User ID and password.' });
      return;
    }

    let valid = false;
    let resolvedUserId = '';

    if (mode === 'env') {
      const userMatches = verifyConstantTimeString(userId.toLowerCase(), getEnvUserId().toLowerCase());
      const passMatches = verifyConstantTimeString(password, getEnvPasscode());
      valid = userMatches && passMatches;
      resolvedUserId = getEnvUserId();
    } else {
      const cred = getClaimedCredential();
      if (cred) {
        const userMatches = verifyConstantTimeString(userId.toLowerCase(), cred.userId.toLowerCase());
        const passMatches = verifyPasswordAgainstHash(password, cred.salt, cred.hash);
        valid = userMatches && passMatches;
        resolvedUserId = cred.userId;
      }
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid User ID or password.' });
      return;
    }

    const token = createSessionToken();
    res.json({ token, mode, userId: resolvedUserId });
  });

  app.post('/api/admin/auth/logout', requireAdminAuth, (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) activeSessions.delete(token);
    res.json({ ok: true });
  });

  app.post('/api/admin/auth/change-password', requireAdminAuth, (req: Request, res: Response) => {
    if (!checkAuthRateLimit(req, res)) return;

    const mode = getAuthMode();
    if (mode === 'unclaimed') {
      res.status(409).json({ error: 'Portal credentials are not configured yet.' });
      return;
    }

    const activeUserId = getActiveUserId();
    const cred = getClaimedCredential();

    const body = req.body as
      | { currentPassword?: unknown; newPassword?: unknown; newUserId?: unknown }
      | undefined;
    const currentPassword =
      typeof body?.currentPassword === 'string' ? body.currentPassword.trim() : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword.trim() : '';
    const rawNewUserId =
      typeof body?.newUserId === 'string' ? body.newUserId.trim() : activeUserId;

    if (!currentPassword) {
      res.status(400).json({ error: 'Please enter your current password.' });
      return;
    }
    if (!isValidUserId(rawNewUserId)) {
      res.status(400).json({
        error:
          'User ID must be 3–64 characters and use only letters, numbers, dots, underscores, hyphens, or @.',
      });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
      return;
    }
    if (
      currentPassword === newPassword &&
      rawNewUserId.toLowerCase() === activeUserId.toLowerCase()
    ) {
      res.status(400).json({ error: 'Please enter a different new User ID or new password.' });
      return;
    }

    const currentValid =
      mode === 'env'
        ? verifyConstantTimeString(currentPassword, getEnvPasscode())
        : Boolean(cred && verifyPasswordAgainstHash(currentPassword, cred.salt, cred.hash));

    if (!currentValid) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const { salt, hash } = hashPassword(newPassword);
    const envFp = getEnvFingerprint();
    const updatedCred: StoredAdminCredential = {
      userId: rawNewUserId,
      salt,
      hash,
      ...(envFp ? { envFingerprint: envFp } : {}),
      createdAt: new Date().toISOString(),
    };
    writeJsonFileAtomic(ADMIN_AUTH_FILE, updatedCred);

    // Revoke all previous sessions and issue a fresh token for the current executive
    activeSessions.clear();
    const token = createSessionToken();
    res.json({ ok: true, token, userId: updatedCred.userId });
  });

  // ── Protected Portal Inquiry Management Routes ──────────────────────────────
  app.get('/api/admin/inquiries', requireAdminAuth, (_req: Request, res: Response) => {
    const records = loadInquiriesFromDisk();
    res.json({ records, userId: getActiveUserId() });
  });

  app.patch('/api/admin/inquiries/:id', requireAdminAuth, (req: Request, res: Response) => {
    const id = cleanText(req.params.id, 100);
    const body = req.body as { status?: unknown } | undefined;
    const status = body?.status as InquiryStatus;

    if (!id || !ALLOWED_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid inquiry ID or status.' });
      return;
    }

    const records = loadInquiriesFromDisk();
    let found = false;
    const updated = records.map((item) => {
      if (item.id === id) {
        found = true;
        return { ...item, status };
      }
      return item;
    });

    if (!found) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }

    saveInquiriesToDisk(updated);
    res.json({ records: updated });
  });

  app.delete('/api/admin/inquiries/:id', requireAdminAuth, (req: Request, res: Response) => {
    const id = cleanText(req.params.id, 100);
    if (!id) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }

    const records = loadInquiriesFromDisk();
    const updated = records.filter((item) => item.id !== id);
    if (updated.length === records.length) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }

    saveInquiriesToDisk(updated);
    res.json({ records: updated });
  });

  // ── Vite Dev Middleware or Production Static Bundle ─────────────────────────
  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Agilavetri server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
