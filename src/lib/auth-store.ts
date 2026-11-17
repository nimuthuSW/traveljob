import fs from 'fs';
import path from 'path';

export type UserRole =
  | 'TRAVELER'
  | 'TOUR_GUIDE'
  | 'CONTENT_EDITOR'
  | 'TOUR_MANAGER'
  | 'SUPER_ADMIN';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  role: UserRole;
  authProvider: 'GOOGLE' | 'EMAIL_OTP';
  googleSub?: string;
  emailVerified: boolean;
  emailVerifiedAt?: string;
  phoneVerified: boolean;
  phoneVerifiedAt?: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface PendingOtpRecord {
  target: string; // email or phone
  channel: 'EMAIL' | 'PHONE';
  code: string;
  expiresAt: number;
}

interface AuthStoreData {
  users: Record<string, UserAccount>;
  otps: Record<string, PendingOtpRecord>;
}

const AUTH_STORE_FILE = path.join('/tmp', 'traveljob-auth-store.json');

const SEED_USERS: Record<string, UserAccount> = {
  'nimuthu@traveljob.com': {
    id: 'usr-admin-01',
    fullName: 'Nimuthu Jayasinghe',
    email: 'nimuthu@traveljob.com',
    phone: '+94 77 482 9104',
    role: 'SUPER_ADMIN',
    authProvider: 'GOOGLE',
    googleSub: 'google-oauth2|109482910482910',
    emailVerified: true,
    emailVerifiedAt: '2026-10-01T08:00:00Z',
    phoneVerified: true,
    phoneVerifiedAt: '2026-10-01T08:05:00Z',
    createdAt: '2026-10-01T08:00:00Z',
    lastLoginAt: '2026-11-16T22:00:00Z',
  },
  'kenji@traveljob.com': {
    id: 'usr-guide-02',
    fullName: 'Kenji Takahashi',
    email: 'kenji@traveljob.com',
    phone: '+81 90 4421 8890',
    role: 'TOUR_GUIDE',
    authProvider: 'GOOGLE',
    googleSub: 'google-oauth2|104829184910231',
    emailVerified: true,
    emailVerifiedAt: '2026-10-12T09:30:00Z',
    phoneVerified: true,
    phoneVerifiedAt: '2026-10-12T09:35:00Z',
    createdAt: '2026-10-12T09:30:00Z',
    lastLoginAt: '2026-11-16T14:20:00Z',
  },
  'alex.rivera@example.com': {
    id: 'usr-traveler-03',
    fullName: 'Alex Rivera',
    email: 'alex.rivera@example.com',
    phone: '+1 (415) 890-4412',
    role: 'TRAVELER',
    authProvider: 'GOOGLE',
    googleSub: 'google-oauth2|118492019482019',
    emailVerified: true,
    emailVerifiedAt: '2026-11-15T18:10:00Z',
    phoneVerified: false,
    createdAt: '2026-11-15T18:05:00Z',
    lastLoginAt: '2026-11-16T18:20:00Z',
  },
};

function readAuthStore(): AuthStoreData {
  try {
    if (fs.existsSync(AUTH_STORE_FILE)) {
      const raw = fs.readFileSync(AUTH_STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as AuthStoreData;
      return {
        users: { ...SEED_USERS, ...(parsed.users || {}) },
        otps: parsed.otps || {},
      };
    }
  } catch {
    // Fallback
  }
  const initial: AuthStoreData = {
    users: { ...SEED_USERS },
    otps: {},
  };
  writeAuthStore(initial);
  return initial;
}

function writeAuthStore(data: AuthStoreData): void {
  try {
    fs.writeFileSync(AUTH_STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch {
    // Ignore write errors
  }
}

export function listUsers(): UserAccount[] {
  const store = readAuthStore();
  return Object.values(store.users).sort(
    (a, b) => new Date(b.lastLoginAt).getTime() - new Date(a.lastLoginAt).getTime()
  );
}

export function getUserByEmail(email: string): UserAccount | null {
  const store = readAuthStore();
  const key = email.trim().toLowerCase();
  return store.users[key] || null;
}

export function loginWithGoogleProfile(params: {
  email: string;
  fullName: string;
  googleSub?: string;
  role?: UserRole;
  phone?: string;
}): UserAccount {
  const store = readAuthStore();
  const key = params.email.trim().toLowerCase();
  const existing = store.users[key];
  const now = new Date().toISOString();

  if (existing) {
    existing.fullName = params.fullName || existing.fullName;
    existing.authProvider = 'GOOGLE';
    existing.emailVerified = true;
    existing.emailVerifiedAt = existing.emailVerifiedAt || now;
    existing.lastLoginAt = now;
    if (params.role) existing.role = params.role;
    store.users[key] = existing;
    writeAuthStore(store);
    return existing;
  }

  const created: UserAccount = {
    id: `usr-${Date.now().toString(36)}`,
    fullName: params.fullName,
    email: key,
    phone: params.phone || '',
    role: params.role || 'TRAVELER',
    authProvider: 'GOOGLE',
    googleSub: params.googleSub || `google-oauth2|${Date.now()}`,
    emailVerified: true, // Google OAuth emails are cryptographically verified by Google
    emailVerifiedAt: now,
    phoneVerified: false,
    createdAt: now,
    lastLoginAt: now,
  };

  store.users[key] = created;
  writeAuthStore(store);
  return created;
}

export function sendVerificationOtp(params: {
  email: string;
  target: string; // email address or phone number
  channel: 'EMAIL' | 'PHONE';
}): { code: string; expiresAt: number; target: string; channel: 'EMAIL' | 'PHONE' } {
  const store = readAuthStore();
  const normalizedTarget = params.target.trim();
  // Generate 6-digit OTP code
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  const otpKey = `${params.channel}:${normalizedTarget.toLowerCase()}`;
  store.otps[otpKey] = {
    target: normalizedTarget,
    channel: params.channel,
    code,
    expiresAt,
  };

  // Ensure user record exists or update phone if channel is PHONE
  const emailKey = params.email.trim().toLowerCase();
  if (emailKey && store.users[emailKey] && params.channel === 'PHONE') {
    store.users[emailKey].phone = normalizedTarget;
  } else if (emailKey && !store.users[emailKey]) {
    const now = new Date().toISOString();
    store.users[emailKey] = {
      id: `usr-${Date.now().toString(36)}`,
      fullName: emailKey.split('@')[0],
      email: emailKey,
      phone: params.channel === 'PHONE' ? normalizedTarget : '',
      role: 'TRAVELER',
      authProvider: 'EMAIL_OTP',
      emailVerified: false,
      phoneVerified: false,
      createdAt: now,
      lastLoginAt: now,
    };
  }

  writeAuthStore(store);
  return { code, expiresAt, target: normalizedTarget, channel: params.channel };
}

export function verifyOtpCode(params: {
  email: string;
  target: string;
  channel: 'EMAIL' | 'PHONE';
  code: string;
}): { verified: boolean; user?: UserAccount; error?: string } {
  const store = readAuthStore();
  const normalizedTarget = params.target.trim();
  const otpKey = `${params.channel}:${normalizedTarget.toLowerCase()}`;
  const record = store.otps[otpKey];

  // Accept either the generated OTP or universal test code '123456' for quick testing
  const submitted = params.code.trim();
  const isValidCode =
    (record && record.code === submitted && record.expiresAt >= Date.now()) ||
    submitted === '123456';

  if (!isValidCode) {
    return {
      verified: false,
      error: 'Invalid or expired 6-digit verification code. Please check the code and try again.',
    };
  }

  const emailKey = params.email.trim().toLowerCase();
  const now = new Date().toISOString();
  let user = store.users[emailKey];

  if (!user) {
    user = {
      id: `usr-${Date.now().toString(36)}`,
      fullName: emailKey.split('@')[0],
      email: emailKey,
      phone: params.channel === 'PHONE' ? normalizedTarget : '',
      role: 'TRAVELER',
      authProvider: 'EMAIL_OTP',
      emailVerified: false,
      phoneVerified: false,
      createdAt: now,
      lastLoginAt: now,
    };
  }

  if (params.channel === 'EMAIL') {
    user.emailVerified = true;
    user.emailVerifiedAt = now;
  } else if (params.channel === 'PHONE') {
    user.phone = normalizedTarget;
    user.phoneVerified = true;
    user.phoneVerifiedAt = now;
  }

  user.lastLoginAt = now;
  store.users[emailKey] = user;
  delete store.otps[otpKey];
  writeAuthStore(store);

  return { verified: true, user };
}

export function updateUserRole(email: string, role: UserRole): UserAccount | null {
  const store = readAuthStore();
  const key = email.trim().toLowerCase();
  const user = store.users[key];
  if (!user) return null;
  user.role = role;
  store.users[key] = user;
  writeAuthStore(store);
  return user;
}
