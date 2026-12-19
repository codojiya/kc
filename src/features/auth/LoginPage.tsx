import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { BrandWordmark } from '@/components/ui/brand';
import { Button } from '@/components/ui/button';
import { SimulatedChip } from '@/components/ui/status-badge';
import { useDemoStore } from '@/state/useDemoStore';
import { ROLE_META, Role } from '@/types/domain';

const ROLE_OPTIONS: Role[] = ['dispatcher', 'hospital', 'ambulance', 'family'];

export function LoginPage() {
  const navigate = useNavigate();
  const enterSession = useDemoStore((s) => s.enterSession);
  const currentSession = useDemoStore((s) => s.session);

  const [role, setRole] = useState<Role>(currentSession?.role || 'dispatcher');
  const [displayName, setDisplayName] = useState<string>('');

  useEffect(() => {
    document.title = 'Demo sign-in · GoldenHour';
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    enterSession(role, displayName.trim() || ROLE_META[role].guestName, !displayName.trim());
    navigate(ROLE_META[role].defaultRoute);
  };

  const handleGuest = () => {
    enterSession(role, ROLE_META[role].guestName, true);
    navigate(ROLE_META[role].defaultRoute);
  };

  return (
    <div className="min-h-screen bg-canvas grid grid-cols-1 lg:grid-cols-12">
      {/* Left Painterly Column */}
      <div className="relative lg:col-span-6 min-h-[260px] lg:min-h-screen overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <img
          src="/images/login-mumbai-dawn.jpg"
          alt="Luminous painterly Mumbai dawn with warm clouds and hazy waterfront"
          className="absolute inset-0 h-full w-full object-cover object-bottom"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-canvas/40 via-canvas/20 to-transparent lg:to-canvas/25"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Link
            to="/"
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
            Explore how dispatchers, ambulance crews, hospitals and families stay aligned during a
            simulated golden-hour journey.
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
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 lg:p-14 bg-surface border-t lg:border-t-0 lg:border-l border-border">
        <div className="w-full max-w-[440px]">
          <BrandWordmark tone="dark" size="md" />

          <h2 className="mt-7 font-display text-[38px] sm:text-[44px] leading-[1.04] text-ink">
            Welcome to GoldenHour.
          </h2>
          <p className="mt-2 text-[15px] text-muted">
            Explore a better-prepared arrival.
          </p>

          <div className="mt-5">
            <SimulatedChip label="Demo sign-in · No password required" />
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="role-select"
                className="block text-sm font-medium text-ink mb-2"
              >
                Role
              </label>
              <select
                id="role-select"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full h-12 rounded-xl border border-border bg-canvas px-4 text-sm font-medium text-ink focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/25"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_META[r].label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {ROLE_META[role].description}
              </p>
            </div>

            <div>
              <label
                htmlFor="demo-name"
                className="block text-sm font-medium text-ink mb-2"
              >
                Demo display name{' '}
                <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="demo-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={ROLE_META[role].guestName}
                className="w-full h-12 rounded-xl border border-border bg-canvas px-4 text-sm text-ink placeholder:text-muted/80 focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/25"
              />
            </div>

            <div className="space-y-3 pt-1">
              <Button type="submit" size="lg" className="w-full">
                Enter demo
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="w-full"
                onClick={handleGuest}
              >
                Continue as guest
              </Button>
            </div>
          </form>

          <div className="mt-6 rounded-xl border border-border bg-canvas p-4 flex items-start gap-3">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-muted">
              No account required. Use fictional details only. Each browser tab keeps its own
              selected role in <code className="text-ink">sessionStorage</code> while sharing the
              local demo dataset across same-origin tabs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
