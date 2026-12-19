import type { Role } from '@/types/domain';

const ACCOUNTS_KEY = 'goldenhour.accounts.v1';

export interface LocalAccountRecord {
  id: string;
  email: string;
  displayName: string;
  role: Role;
  passwordHash: string;
  createdAt: string;
}

let memoryAccounts: LocalAccountRecord[] = [];

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(`gh-local:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Simple fallback hash for restricted non-secure contexts
  let h = 0;
  for (let i = 0; i < data.length; i += 1) {
    h = (Math.imul(31, h) + data[i]) | 0;
  }
  return `fb-${(h >>> 0).toString(16)}`;
}

function readAccounts(): LocalAccountRecord[] {
  if (typeof window === 'undefined') return memoryAccounts;
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return memoryAccounts;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalAccountRecord[]) : [];
  } catch {
    return memoryAccounts;
  }
}

function writeAccounts(accounts: LocalAccountRecord[]): void {
  memoryAccounts = accounts;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Graceful fallback to memory
  }
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  account?: Omit<LocalAccountRecord, 'passwordHash'>;
}

export async function registerLocalAccount(input: {
  email: string;
  password: string;
  displayName: string;
  role: Role;
}): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  if (input.password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }
  const existing = readAccounts();
  if (existing.some((a) => a.email === email)) {
    return { ok: false, error: 'An account with this email already exists. Switch to Sign in.' };
  }
  const passwordHash = await hashPassword(input.password);
  const record: LocalAccountRecord = {
    id: `acc-${Date.now().toString(36)}`,
    email,
    displayName: input.displayName.trim() || email.split('@')[0],
    role: input.role,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  writeAccounts([record, ...existing]);
  const { passwordHash: _omit, ...safe } = record;
  return { ok: true, account: safe };
}

export async function signInLocalAccount(input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();
  if (!email || !input.password) {
    return { ok: false, error: 'Enter both email and password, or continue as guest.' };
  }
  const accounts = readAccounts();
  const match = accounts.find((a) => a.email === email);
  if (!match) {
    return {
      ok: false,
      error: 'No local account found for this email. Create an account or continue as guest.',
    };
  }
  const hash = await hashPassword(input.password);
  if (hash !== match.passwordHash) {
    return { ok: false, error: 'Incorrect password for this account.' };
  }
  const { passwordHash: _omit, ...safe } = match;
  return { ok: true, account: safe };
}
