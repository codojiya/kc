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
  ShieldCheck,
} from 'lucide-react';
import { BrandWordmark } from '@/components/ui/brand';
import { Button } from '@/components/ui/button';
import { SimulatedChip } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';
import { ROLE_META, Role } from '@/types/domain';

const PERSONAS: {
  role: Role;
  badgeId: string;
  shiftTag: string;
  icon: typeof LayoutGrid;
}[] = [
  {
    role: 'dispatcher',
    badgeId: 'OP-MUM-01',
    shiftTag: 'SHIFT-DEMO-07',
    icon: LayoutGrid,
  },
  {
    role: 'hospital',
    badgeId: 'HRB-ED-04',
    shiftTag: 'DESK-DEMO-01',
    icon: Hospital,
  },
  {
    role: 'ambulance',
    badgeId: 'AMB-DEMO-01',
    shiftTag: 'CREW-DEMO-03',
    icon: Ambulance,
  },
  {
    role: 'family',
    badgeId: 'FAM-0427',
    shiftTag: 'LINK-DEMO-27',
    icon: Heart,
  },
];

export function LoginPage() {
  const router = useRouter();
  const enterSession = useDemoStore((s) => s.enterSession);
  const currentSession = useDemoStore((s) => s.session);

  const [role, setRole] = useState<Role>(currentSession?.role || 'dispatcher');
  const [displayName, setDisplayName] = useState<string>('');
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    document.title = 'Demo sign-in · GoldenHour';
  }, []);

  const activePersona = PERSONAS.find((p) => p.role === role) || PERSONAS[0];

  const completeEntry = (isGuest: boolean) => {
    setEntering(true);
    const name = isGuest
      ? ROLE_META[role].guestName
      : displayName.trim() || ROLE_META[role].guestName;
    window.setTimeout(() => {
      enterSession(role, name, isGuest);
      router.push(ROLE_META[role].defaultRoute);
    }, 320);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    completeEntry(!displayName.trim());
  };

  return (
    <div className="min-h-screen bg-canvas grid grid-cols-1 lg:grid-cols-12">
      {/* Left Painterly Column */}
      <div className="relative lg:col-span-6 min-h-[260px] lg:min-h-screen overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-14">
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
            Pick a fictional role persona below to step straight into a populated Mumbai demo
            workspace — no account, password or API keys required.
          </p>
        </div>

        <div className="relative z-10 hidden lg:block">
          <SimulatedChip
            label="Mumbai edition · Interactive prototype"
            className="bg-surface/90 backdrop-blur-sm"
          />
        </div>
      </div>

      {/* Right Ivory Sign-In Form Column */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-surface border-t lg:border-t-0 lg:border-l border-border">
        <div className="w-full max-w-[460px]">
          <BrandWordmark tone="dark" size="md" />

          <h2 className="mt-6 font-display text-[38px] sm:text-[44px] leading-[1.04] text-ink">
            Welcome to GoldenHour.
          </h2>
          <p className="mt-1.5 text-[15px] text-muted">
            Explore a better-prepared arrival.
          </p>

          <div className="mt-4">
            <SimulatedChip label="Fake demo sign-in · No password required" />
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* One-click Fictional Persona Grid */}
            <div>
              <span className="block text-sm font-medium text-ink mb-2.5">
                Choose a demo persona
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PERSONAS.map((persona) => {
                  const Icon = persona.icon;
                  const active = role === persona.role;
                  return (
                    <button
                      key={persona.role}
                      type="button"
                      onClick={() => setRole(persona.role)}
                      aria-pressed={active}
                      className={cn(
                        'relative flex items-start gap-3 rounded-xl border p-3 text-left transition-all',
                        active
                          ? 'border-emerald bg-sage/65 ring-1 ring-emerald/30'
                          : 'border-border bg-canvas hover:border-[#C5CCC0]'
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                          active ? 'bg-forest text-mint' : 'bg-surface border border-border text-forest'
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">
                          {ROLE_META[persona.role].label}
                        </p>
                        <p className="text-[11px] font-mono text-muted">
                          {persona.badgeId}
                        </p>
                      </div>
                      {active && (
                        <CheckCircle2
                          className="absolute right-2.5 top-2.5 h-4 w-4 text-emerald"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {ROLE_META[role].description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="demo-name"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Display name <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id="demo-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={ROLE_META[role].guestName}
                  className="w-full h-11 rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink placeholder:text-muted/80 focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/25"
                />
              </div>
              <div>
                <span className="block text-sm font-medium text-ink mb-1.5">
                  Demo pass
                </span>
                <div className="flex h-11 items-center rounded-xl border border-border bg-sage/45 px-3 font-mono text-xs text-forest">
                  {activePersona.shiftTag}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <Button type="submit" size="lg" className="w-full" disabled={entering}>
                {entering ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Preparing demo workspace…
                  </>
                ) : (
                  <>
                    Enter demo as {ROLE_META[role].shortLabel}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="w-full"
                disabled={entering}
                onClick={() => completeEntry(true)}
              >
                Continue as guest
              </Button>
            </div>
          </form>

          <div className="mt-5 rounded-xl border border-border bg-canvas p-3.5 flex items-start gap-2.5">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-muted">
              Simulated sign-in only — zero real credentials, OTP or external OAuth. Each tab stores
              its selected role in <code className="text-ink">sessionStorage</code> and shares the
              local demo dataset across same-origin tabs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
