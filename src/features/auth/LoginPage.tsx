'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Ambulance,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Heart,
  Hospital,
  LayoutGrid,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { BrandWordmark } from '@/components/ui/brand';
import { Button } from '@/components/ui/button';
import { SimulatedChip } from '@/components/ui/status-badge';
import { DEMO_PERSONAS } from '@/lib/auth/personas';
import { cn } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';
import { ROLE_META, Role } from '@/types/domain';

const ROLE_ICONS: Record<Role, typeof LayoutGrid> = {
  dispatcher: LayoutGrid,
  hospital: Hospital,
  ambulance: Ambulance,
  family: Heart,
};

type AuthMode = 'signin' | 'signup';

export function LoginPage() {
  const router = useRouter();
  const enterSession = useDemoStore((s) => s.enterSession);
  const currentSession = useDemoStore((s) => s.session);

  const [mode, setMode] = useState<AuthMode>('signin');
  const [role, setRole] = useState<Role>(currentSession?.role || 'dispatcher');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [backendOffline, setBackendOffline] = useState<boolean | null>(null);

  useEffect(() => {
    document.title = 'Role sign-in · GoldenHour';
    fetch('/api/health')
      .then((r) => setBackendOffline(!r.ok))
      .catch(() => setBackendOffline(true));
  }, []);

  const launchWorkspace = (targetRole: Role, name: string, isGuest: boolean) => {
    enterSession(targetRole, name, isGuest);
    router.push(ROLE_META[targetRole].defaultRoute);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint = mode === 'signup' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'signup'
          ? {
              email,
              password,
              displayName: displayName || ROLE_META[role].guestName,
              role,
            }
          : { email, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        user?: { role: Role; displayName: string };
      };

      if (!response.ok || !data.user) {
        if (response.status === 503) {
          setBackendOffline(true);
          setError(
            data.error ||
              'Currently backend server is down — please use Continue as guest.'
          );
        } else {
          setError(data.error || 'Authentication failed.');
        }
        setSubmitting(false);
        return;
      }

      launchWorkspace(data.user.role, data.user.displayName, false);
    } catch {
      setBackendOffline(true);
      setError('Currently backend server is down — please use Continue as guest.');
      setSubmitting(false);
    }
  };

  const handleGuest = () => {
    setError(null);
    setSubmitting(true);
    window.setTimeout(() => {
      launchWorkspace(role, ROLE_META[role].guestName, true);
    }, 200);
  };

  return (
    <div className="min-h-screen bg-canvas grid grid-cols-1 lg:grid-cols-12">
      {/* Left Painterly Column */}
      <div className="relative lg:col-span-6 min-h-[250px] lg:min-h-screen overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <img
          src="/images/login-mumbai-dawn.webp"
          alt="Luminous painterly Mumbai dawn with warm clouds and hazy waterfront"
          width={864}
          height={1152}
          fetchPriority="high"
          decoding="sync"
          className="absolute inset-0 h-full w-full object-cover object-bottom"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-canvas/40 via-canvas/20 to-transparent lg:to-canvas/25"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface/90 px-3.5 py-2 text-xs font-medium text-ink shadow-soft backdrop-blur-sm transition-colors hover:bg-surface"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to overview
          </Link>
        </div>

        <div className="relative z-10 my-auto py-8 lg:py-0 max-w-md">
          <h1 className="font-display text-[40px] sm:text-[52px] lg:text-[62px] leading-[1.0] text-ink">
            A little clarity. When it matters most.
          </h1>
          <p className="mt-4 hidden sm:block text-base text-ink/80 leading-relaxed">
            Sign in with your role to coordinate active cases, hospital readiness, ambulance routes,
            and family arrival updates.
          </p>
        </div>

        <div className="relative z-10 hidden lg:block">
          <SimulatedChip
            label="Mumbai edition · Role-based workspace"
            className="bg-surface/90 backdrop-blur-sm"
          />
        </div>
      </div>

      {/* Right Role Sign-In Column */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-surface border-t lg:border-t-0 lg:border-l border-border">
        <div className="w-full max-w-[460px]">
          <BrandWordmark tone="dark" size="md" />

          <h2 className="mt-6 font-display text-[38px] sm:text-[44px] leading-[1.04] text-ink">
            {mode === 'signin' ? 'Sign in to GoldenHour.' : 'Create your role account.'}
          </h2>
          <p className="mt-1.5 text-[15px] text-muted">
            {mode === 'signin'
              ? 'Select your role or sign in with your GoldenHour account.'
              : 'Register a role account backed by Neon Postgres.'}
          </p>

          {backendOffline && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-[#E7D49A] bg-warning-bg px-4 py-2.5 text-xs font-medium text-warning-fg"
            >
              Currently backend server is down — please use{' '}
              <strong>Continue as guest</strong>.
            </div>
          )}

          {/* Sign in / Create account segmented toggle */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="mt-5 grid grid-cols-2 rounded-full border border-border bg-canvas p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
              className={cn(
                'h-9 rounded-full text-sm font-medium transition-colors',
                mode === 'signin' ? 'bg-forest text-canvas shadow-soft' : 'text-muted hover:text-ink'
              )}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={cn(
                'h-9 rounded-full text-sm font-medium transition-colors',
                mode === 'signup' ? 'bg-forest text-canvas shadow-soft' : 'text-muted hover:text-ink'
              )}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Role Selector Cards */}
            <div>
              <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted mb-2">
                Select role
              </span>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_PERSONAS.map((persona) => {
                  const Icon = ROLE_ICONS[persona.role];
                  const active = role === persona.role;
                  return (
                    <button
                      key={persona.role}
                      type="button"
                      onClick={() => setRole(persona.role)}
                      aria-pressed={active}
                      className={cn(
                        'relative flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all',
                        active
                          ? 'border-emerald bg-sage/70 ring-1 ring-emerald/25'
                          : 'border-border bg-canvas hover:border-[#C5CCC0]'
                      )}
                    >
                      <span
                        className={cn(
                          'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                          active
                            ? 'bg-forest text-mint'
                            : 'bg-surface border border-border text-forest'
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-ink truncate">
                          {ROLE_META[persona.role].label}
                        </span>
                        <span className="block text-[10px] font-mono text-muted">
                          {persona.badgeId}
                        </span>
                      </span>
                      {active && (
                        <CheckCircle2
                          className="absolute right-2 top-2 h-3.5 w-3.5 text-emerald"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Full name
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={ROLE_META[role].guestName}
                    className="w-full h-11 rounded-xl border border-border bg-canvas pl-10 pr-3.5 text-sm text-ink placeholder:text-muted/80 focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/25"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-sm font-medium text-ink mb-1.5"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@hospital.example"
                  className="w-full h-11 rounded-xl border border-border bg-canvas pl-10 pr-3.5 text-sm text-ink placeholder:text-muted/80 focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/25"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-ink mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signin' ? 'Enter password' : 'At least 6 characters'}
                  className="w-full h-11 rounded-xl border border-border bg-canvas pl-10 pr-3.5 text-sm text-ink placeholder:text-muted/80 focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/25"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#E4C5BC] bg-error-bg px-3.5 py-2.5 text-xs font-medium text-error-fg"
              >
                {error}
              </p>
            )}

            <div className="space-y-2.5 pt-1">
              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Signing in…
                  </>
                ) : (
                  <>
                    {mode === 'signin'
                      ? `Sign in as ${ROLE_META[role].shortLabel}`
                      : `Create ${ROLE_META[role].shortLabel} account`}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="w-full"
                disabled={submitting}
                onClick={handleGuest}
              >
                Continue as guest ({ROLE_META[role].shortLabel})
              </Button>
            </div>
          </form>

          <div className="mt-5 flex items-start gap-2.5 text-[11px] leading-relaxed text-muted">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald"
              aria-hidden="true"
            />
            <p>
              Account authentication connects to Neon Postgres API routes (
              <code className="text-ink">/api/auth/*</code>) with scrypt hashing and HttpOnly
              cookies. When the database is not connected, use <strong>Continue as guest</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
