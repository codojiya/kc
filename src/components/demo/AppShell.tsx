import { ReactNode, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Activity,
  AlertTriangle,
  Ambulance,
  ChevronDown,
  Clock3,
  Heart,
  Hospital as HospitalIcon,
  LayoutGrid,
  LogOut,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  User,
  WifiOff,
} from 'lucide-react';
import { BrandWordmark } from '@/components/ui/brand';
import { SimulatedChip } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';
import { ROLE_META, Role } from '@/types/domain';
import { ScenarioBar } from './ScenarioBar';
import { GuidedTourBanner } from './GuidedTourBanner';

interface AppShellProps {
  title: string;
  subtitle?: string;
  defaultRole?: Role;
  children: ReactNode;
  showScenarioBar?: boolean;
  hideSidebarOnMobileOnly?: boolean;
}

const ROLE_ICONS: Record<Role, typeof LayoutGrid> = {
  dispatcher: LayoutGrid,
  hospital: HospitalIcon,
  ambulance: Ambulance,
  family: Heart,
};

export function AppShell({
  title,
  subtitle,
  defaultRole = 'dispatcher',
  children,
  showScenarioBar = true,
}: AppShellProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const session = useDemoStore((s) => s.session);
  const dataset = useDemoStore((s) => s.dataset);
  const storageFallback = useDemoStore((s) => s.storageFallback);
  const notice = useDemoStore((s) => s.notice);
  const clearNotice = useDemoStore((s) => s.clearNotice);
  const ensureGuestSession = useDemoStore((s) => s.ensureGuestSession);
  const switchRole = useDemoStore((s) => s.switchRole);
  const logoutSession = useDemoStore((s) => s.logoutSession);
  const resetDemo = useDemoStore((s) => s.resetDemo);
  const advanceJourneyTick = useDemoStore((s) => s.advanceJourneyTick);

  useEffect(() => {
    ensureGuestSession(defaultRole);
  }, [defaultRole, ensureGuestSession]);

  // Dispose journey timer on unmount and pause when tab is hidden.
  const anyJourneyRunning = dataset.cases.some((c) => c.journeyRunning && !c.isCompleted);
  useEffect(() => {
    if (!anyJourneyRunning) return;
    const interval = window.setInterval(() => {
      if (document.hidden) return;
      advanceJourneyTick();
    }, 900);
    return () => window.clearInterval(interval);
  }, [anyJourneyRunning, advanceJourneyTick]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => clearNotice(), 4200);
    return () => window.clearTimeout(timer);
  }, [notice, clearNotice]);

  useEffect(() => {
    document.title = `${title} · GoldenHour Demo`;
  }, [title]);

  const activeRole = session?.role || defaultRole;
  const displayName = session?.displayName || ROLE_META[activeRole].guestName;
  const selectedCaseId = dataset.selectedCaseId || 'GH-0427';

  const navItems = [
    {
      label: 'Overview',
      to: '/demo/dispatch',
      icon: LayoutGrid,
      active: location.pathname === '/demo/dispatch',
    },
    {
      label: 'Live cases',
      to: `/demo/cases/${selectedCaseId}`,
      icon: Activity,
      active: location.pathname.startsWith('/demo/cases/'),
    },
    {
      label: 'Hospitals',
      to: '/demo/hospitals',
      icon: HospitalIcon,
      active: location.pathname === '/demo/hospitals',
    },
    {
      label: 'Mobile mockup',
      to: '/demo/mobile',
      icon: Smartphone,
      active: location.pathname === '/demo/mobile',
    },
    {
      label: 'Activity',
      to: '/demo/activity',
      icon: Clock3,
      active: location.pathname === '/demo/activity',
    },
  ];

  const handleRoleSwitch = (nextRole: Role) => {
    switchRole(nextRole);
    if (nextRole === 'family') {
      navigate(`/demo/family/${selectedCaseId}`);
    } else {
      navigate(ROLE_META[nextRole].defaultRoute);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      {/* Desktop Forest Sidebar */}
      <aside className="hidden lg:flex w-[224px] shrink-0 flex-col bg-forest text-canvas sticky top-0 h-screen">
        <div className="px-5 pt-6 pb-5">
          <Link to="/" aria-label="GoldenHour landing page">
            <BrandWordmark tone="light" size="sm" />
          </Link>
        </div>

        <nav aria-label="Workspace navigation" className="px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors',
                  item.active
                    ? 'bg-mint/18 text-canvas'
                    : 'text-canvas/75 hover:bg-mint/10 hover:text-canvas'
                )}
              >
                <Icon
                  className={cn('h-4 w-4 shrink-0', item.active ? 'text-mint' : 'text-canvas/70')}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-mint/15 px-3 pt-5">
          <p className="px-3.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-mint/70">
            Role views
          </p>
          <div className="space-y-1">
            {(['dispatcher', 'hospital', 'ambulance', 'family'] as Role[]).map((r) => {
              const Icon = ROLE_ICONS[r];
              const targetRoute =
                r === 'family' ? `/demo/family/${selectedCaseId}` : ROLE_META[r].defaultRoute;
              const isCurrentRoute =
                (r === 'dispatcher' && location.pathname === '/demo/dispatch') ||
                (r === 'hospital' && location.pathname === '/demo/hospital') ||
                (r === 'ambulance' && location.pathname === '/demo/ambulance') ||
                (r === 'family' && location.pathname.startsWith('/demo/family/'));

              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRoleSwitch(r)}
                  className={cn(
                    'flex w-full min-h-[38px] items-center gap-3 rounded-xl px-3.5 text-[13px] font-medium transition-colors text-left',
                    isCurrentRoute
                      ? 'bg-emerald/45 text-canvas'
                      : 'text-canvas/70 hover:bg-mint/10 hover:text-canvas'
                  )}
                  data-route={targetRoute}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {ROLE_META[r].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-auto p-4 border-t border-mint/15 space-y-2.5">
          <div className="rounded-xl bg-forest-deep/65 p-3 text-[11px] leading-relaxed text-canvas/75">
            <p className="font-semibold text-mint">Simulated data</p>
            <p className="mt-0.5">
              Browser-only demo. Tabs sync locally; no real dispatch service.
            </p>
          </div>
          <Link
            to="/"
            className="flex min-h-[36px] items-center justify-center rounded-full border border-mint/25 px-3 text-xs font-medium text-canvas/85 transition-colors hover:bg-mint/10"
          >
            Back to landing page
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-8">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-canvas/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <Link to="/" className="lg:hidden shrink-0" aria-label="GoldenHour home">
                <BrandWordmark tone="dark" size="sm" />
              </Link>
              <div className="hidden lg:flex items-center gap-3">
                <SimulatedChip />
                {dataset.scenario.offlineSimulated && (
                  <SimulatedChip tone="warning" label="Offline simulated · Last-known state" />
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Role Switcher Dropdown */}
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-border bg-surface px-3.5 text-xs sm:text-[13px] font-medium text-ink transition-colors hover:bg-sage"
                    aria-label="Switch demo role"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald" aria-hidden="true" />
                    <span>{ROLE_META[activeRole].shortLabel}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="z-50 min-w-[210px] rounded-2xl border border-border bg-surface p-1.5 shadow-dialog"
                  >
                    <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                      Switch view (this tab)
                    </p>
                    {(['dispatcher', 'hospital', 'ambulance', 'family'] as Role[]).map((r) => {
                      const Icon = ROLE_ICONS[r];
                      return (
                        <DropdownMenu.Item
                          key={r}
                          onSelect={() => handleRoleSwitch(r)}
                          className={cn(
                            'flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm outline-none transition-colors focus:bg-sage',
                            activeRole === r ? 'bg-sage font-semibold text-forest' : 'text-ink'
                          )}
                        >
                          <Icon className="h-4 w-4 text-forest" aria-hidden="true" />
                          {ROLE_META[r].label}
                        </DropdownMenu.Item>
                      );
                    })}
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>

              {/* Guest / Session Menu */}
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-border bg-surface px-3 text-xs sm:text-[13px] font-medium text-ink transition-colors hover:bg-sage"
                    aria-label="Guest session menu"
                  >
                    <User className="h-4 w-4 text-muted" aria-hidden="true" />
                    <span className="hidden sm:inline max-w-[140px] truncate">{displayName}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="z-50 min-w-[220px] rounded-2xl border border-border bg-surface p-1.5 shadow-dialog"
                  >
                    <div className="px-3 py-2 border-b border-border mb-1">
                      <p className="text-xs font-semibold text-ink truncate">{displayName}</p>
                      <p className="text-[11px] text-muted">
                        {session?.isGuest ? 'Guest session' : 'Mock demo identity'} ·{' '}
                        {ROLE_META[activeRole].label}
                      </p>
                    </div>
                    <DropdownMenu.Item
                      onSelect={() => resetDemo()}
                      className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm text-ink outline-none focus:bg-sage"
                    >
                      <RotateCcw className="h-4 w-4 text-muted" aria-hidden="true" />
                      Reset demo data
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      onSelect={() => navigate('/')}
                      className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm text-ink outline-none focus:bg-sage"
                    >
                      <SlidersHorizontal className="h-4 w-4 text-muted" aria-hidden="true" />
                      Public landing page
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      onSelect={() => {
                        logoutSession();
                        navigate('/login');
                      }}
                      className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm text-error-fg outline-none focus:bg-error-bg/70"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Leave demo session
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>
          </div>
        </header>

        {/* Status Banners */}
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-4 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 lg:hidden">
            <SimulatedChip />
            {dataset.scenario.offlineSimulated && (
              <SimulatedChip tone="warning" label="Offline simulated" />
            )}
          </div>

          {dataset.scenario.offlineSimulated && (
            <div
              role="status"
              className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E7D49A] bg-warning-bg px-4 py-2.5 text-sm text-warning-fg"
            >
              <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="flex-1">
                <strong>Offline mode simulated.</strong> Showing last-known local state. Fresh
                hospital acceptance is paused until connectivity is restored
                {dataset.scenario.queuedUpdates > 0
                  ? ` (${dataset.scenario.queuedUpdates} queued update${
                      dataset.scenario.queuedUpdates === 1 ? '' : 's'
                    }).`
                  : '.'}
              </span>
            </div>
          )}

          {storageFallback && (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-xl border border-border bg-sage px-4 py-2 text-xs text-forest"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Browser storage unavailable. Using temporary in-memory session state.
            </div>
          )}

          {notice && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald/35 bg-sage px-4 py-2.5 text-sm font-medium text-forest"
            >
              <span>{notice}</span>
              <button
                type="button"
                onClick={clearNotice}
                className="text-xs underline underline-offset-2 hover:text-ink"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Page Title */}
          <div className="pt-2 pb-1">
            <h1 className="font-display text-[32px] sm:text-[38px] lg:text-[42px] leading-[1.05] text-ink">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-sm sm:text-[15px] text-muted">{subtitle}</p>
            )}
          </div>

          {/* Guided Tour Banner */}
          {dataset.scenario.guidedTourOpen && <GuidedTourBanner />}
        </div>

        {/* Workspace Body */}
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 sm:px-6 lg:px-8 pt-4 pb-6">
          {children}
        </main>

        {/* Bottom Scenario Bar */}
        {showScenarioBar && (
          <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 pb-4">
            <ScenarioBar />
          </div>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile workspace navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-surface/95 backdrop-blur-md lg:hidden"
      >
        {[
          {
            label: 'Dispatch',
            to: '/demo/dispatch',
            icon: LayoutGrid,
            active: location.pathname === '/demo/dispatch',
          },
          {
            label: 'Hospital',
            to: '/demo/hospital',
            icon: HospitalIcon,
            active: location.pathname === '/demo/hospital',
          },
          {
            label: 'Crew',
            to: '/demo/ambulance',
            icon: Ambulance,
            active: location.pathname === '/demo/ambulance',
          },
          {
            label: 'Family',
            to: `/demo/family/${selectedCaseId}`,
            icon: Heart,
            active: location.pathname.startsWith('/demo/family/'),
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                item.active ? 'text-forest bg-sage/65' : 'text-muted hover:text-ink'
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
