import { SESSION_KEY } from '@/data/seed';
import { ROLE_META, type MockSession, type Role } from '@/types/domain';

let inMemorySession: MockSession | null = null;

/**
 * Per-tab demo session helper using sessionStorage with in-memory fallback.
 * Intentionally NOT real authentication or security — frontend hackathon prototype only.
 */
export function loadTabSession(): MockSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return inMemorySession;
    const parsed = JSON.parse(raw) as Partial<MockSession>;
    if (!parsed.role || !ROLE_META[parsed.role]) return null;
    return {
      role: parsed.role,
      displayName: parsed.displayName || ROLE_META[parsed.role].guestName,
      isGuest: Boolean(parsed.isGuest),
      hospitalId: parsed.hospitalId || 'H001',
      ambulanceId: parsed.ambulanceId || 'AMB-DEMO-01',
      familyCaseId: parsed.familyCaseId || 'GH-0427',
      enteredAt: parsed.enteredAt || new Date().toISOString(),
    };
  } catch {
    return inMemorySession;
  }
}

export function saveTabSession(session: MockSession | null): boolean {
  inMemorySession = session;
  if (typeof window === 'undefined') return false;
  try {
    if (session) {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
    return true;
  } catch {
    return false;
  }
}

export function createDemoSession(
  role: Role,
  displayName?: string,
  isGuest: boolean = false,
  familyCaseId: string = 'GH-0427'
): MockSession {
  return {
    role,
    displayName: displayName?.trim() || ROLE_META[role].guestName,
    isGuest,
    hospitalId: 'H001',
    ambulanceId: 'AMB-DEMO-01',
    familyCaseId,
    enteredAt: new Date().toISOString(),
  };
}
