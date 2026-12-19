'use client';

import {
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock3,
  MapPin,
  Pause,
  Play,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { AppShell } from '@/components/demo/AppShell';
import { BrandWordmark } from '@/components/ui/brand';
import { Button } from '@/components/ui/button';
import { MumbaiRouteMap } from '@/components/ui/mumbai-route-map';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn, formatRelativeAge } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';

function PhoneFrame({
  badge,
  children,
  footer,
}: {
  badge: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-[348px] rounded-[48px] border-[10px] border-[#1A1F1B] bg-[#1A1F1B] shadow-frame">
      <div className="overflow-hidden rounded-[38px] bg-canvas text-ink flex flex-col min-h-[670px]">
        {/* Realistic iOS Status Bar + Dynamic Island */}
        <div className="relative flex items-center justify-between px-6 pt-3 pb-2 text-[11px] font-semibold text-ink">
          <span>9:41</span>
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-2.5 h-[22px] w-[92px] -translate-x-1/2 rounded-full bg-[#1A1F1B]"
          />
          <span className="inline-flex items-center gap-1.5">
            <Wifi className="h-3 w-3" aria-hidden="true" />
            <span className="inline-block h-2.5 w-5 rounded-[3px] border border-ink/70 p-[1.5px]">
              <span className="block h-full w-4/5 rounded-[1px] bg-ink" />
            </span>
          </span>
        </div>

        {/* App Top Bar */}
        <div className="flex items-center justify-between px-5 py-2.5 border-b border-border/80 bg-surface">
          <BrandWordmark tone="dark" size="sm" />
          <span className="rounded-full border border-border bg-sage px-2.5 py-0.5 text-[10px] font-semibold text-forest">
            {badge}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 px-4 py-4 flex flex-col">{children}</div>

        {/* Optional App Bottom Bar */}
        {footer}

        {/* Home Indicator */}
        <div className="pb-2.5 pt-1.5 flex justify-center bg-surface">
          <span aria-hidden="true" className="h-1 w-28 rounded-full bg-ink/20" />
        </div>
      </div>
    </div>
  );
}

export function MobilePreviewPage() {
  const dataset = useDemoStore((s) => s.dataset);
  const toggleJourneyPlayback = useDemoStore((s) => s.toggleJourneyPlayback);
  const markArrived = useDemoStore((s) => s.markArrived);
  const triggerRoadClosure = useDemoStore((s) => s.triggerRoadClosure);

  const activeCase =
    dataset.cases.find((c) => c.id === dataset.selectedCaseId && !c.isCompleted) ||
    dataset.cases.find((c) => c.id === 'GH-0427') ||
    dataset.cases[0];
  const hospital = dataset.hospitals.find((h) => h.id === activeCase.assignedHospitalId);
  const isReview = activeCase.status === 'needs_review';
  const isArrived = activeCase.status === 'arrived' || activeCase.status === 'handed_over';

  return (
    <AppShell
      title="Mobile app preview."
      subtitle="Both companion apps rendered side by side — live-synced to the same local demo state."
      defaultRole="ambulance"
    >
      {/* Shared Quick Action Strip */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3">
        <p className="text-xs sm:text-sm text-muted">
          Showing live case <strong className="text-ink">{activeCase.id}</strong> →{' '}
          <strong className="text-ink">{hospital?.name ?? activeCase.assignedHospitalId}</strong>
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={activeCase.journeyRunning ? 'warning' : 'emerald'}
            disabled={isArrived || isReview}
            onClick={() => toggleJourneyPlayback(activeCase.id)}
          >
            {activeCase.journeyRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                Pause route
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Animate route
              </>
            )}
          </Button>
          <Button size="sm" variant="secondary" onClick={triggerRoadClosure}>
            {dataset.scenario.roadClosureActive ? 'Restore road' : 'Simulate closure'}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={isArrived}
            onClick={() => markArrived(activeCase.id)}
          >
            Mark arrived
          </Button>
        </div>
      </div>

      {/* Both Real Device Mockups Side by Side */}
      <div className="flex flex-col xl:flex-row items-center xl:items-start justify-center gap-10 lg:gap-14 pb-6">
        {/* Device 1: Ambulance Crew Mobile App */}
        <div className="flex flex-col items-center">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
            01 · Ambulance Crew App
          </p>
          <PhoneFrame
            badge="Crew · Live"
            footer={
              <div className="grid grid-cols-3 border-t border-border bg-surface px-2 py-2 text-[10px] font-medium">
                <div className="flex flex-col items-center gap-0.5 text-forest">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  Route
                </div>
                <div className="flex flex-col items-center gap-0.5 text-muted">
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  Case
                </div>
                <div className="flex flex-col items-center gap-0.5 text-muted">
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  Updates
                </div>
              </div>
            }
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-muted">{activeCase.id}</span>
              <StatusBadge status={activeCase.status} />
            </div>

            <h2 className="mt-2 font-display text-[30px] leading-[1.04] text-ink">
              Your next destination.
            </h2>
            <p className="mt-0.5 text-xs font-medium text-forest">
              {hospital?.name ?? activeCase.assignedHospitalId}
            </p>

            <div className="mt-3 flex items-center gap-2 text-ink">
              <Clock3 className="h-4 w-4 text-emerald" aria-hidden="true" />
              <span className="font-sans text-[30px] font-semibold leading-none tracking-tight tabular-nums">
                {isArrived
                  ? 'Arrived'
                  : isReview
                  ? 'Review'
                  : `ETA ${activeCase.etaMinutes} min`}
              </span>
            </div>

            <MumbaiRouteMap
              hospitals={dataset.hospitals}
              activeCase={activeCase}
              roadClosureActive={dataset.scenario.roadClosureActive}
              showAllPins={false}
              compact
              className="mt-3.5"
            />

            <div className="mt-3.5 rounded-xl border border-border bg-surface p-3 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-ink">
                  {activeCase.preparationStarted
                    ? 'Receiving team ready'
                    : 'Awaiting preparation'}
                </p>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
              </div>
              <p className="mt-0.5 text-muted">
                Last update {formatRelativeAge(activeCase.updatedAt)}
              </p>
            </div>

            <div className="mt-auto pt-4 space-y-2">
              <Button
                size="md"
                className="w-full"
                variant={activeCase.journeyRunning ? 'warning' : 'primary'}
                disabled={isArrived || isReview}
                onClick={() => toggleJourneyPlayback(activeCase.id)}
              >
                {activeCase.journeyRunning ? 'Pause journey' : 'Start journey'}
              </Button>
              <Button
                size="md"
                className="w-full"
                variant="emerald"
                disabled={isArrived}
                onClick={() => markArrived(activeCase.id)}
              >
                {isArrived ? 'Arrived' : 'Mark arrived'}
              </Button>
            </div>
          </PhoneFrame>
        </div>

        {/* Device 2: Family Companion App */}
        <div className="flex flex-col items-center">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
            02 · Family Companion App
          </p>
          <PhoneFrame
            badge="Family · View"
            footer={
              <div className="flex items-center justify-center gap-1.5 border-t border-border bg-surface px-4 py-2.5 text-[10px] text-muted">
                <ShieldCheck className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                Clinical details intentionally omitted
              </div>
            }
          >
            <div className="flex-1 flex flex-col justify-center text-center px-1">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage text-emerald">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>

              <h2 className="mt-5 font-display text-[34px] leading-[1.04] text-ink">
                On the way to care.
              </h2>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-emerald">
                {isReview
                  ? 'Updating journey'
                  : isArrived
                  ? 'Arrived at destination'
                  : 'Hospital confirmed'}
              </p>

              <div className="mt-5 rounded-2xl border border-border bg-surface p-5">
                <p className="text-sm font-semibold text-ink">
                  {isReview ? 'Updating destination' : hospital?.name}
                </p>
                <p className="mt-2 font-sans text-[34px] font-semibold leading-none tracking-tight text-ink tabular-nums">
                  {isArrived
                    ? 'Arrived'
                    : isReview
                    ? 'Updating…'
                    : `${activeCase.etaMinutes} min`}
                </p>
                <p className="mt-2 text-xs text-muted">
                  {isReview
                    ? 'Updated arrival estimate coming shortly.'
                    : 'The receiving team has been informed.'}
                </p>
              </div>

              {/* Clean Progress Tracker */}
              <div className="mt-6 grid grid-cols-3 gap-2">
                {['Confirmed', 'On the way', 'Arrival'].map((label, i) => {
                  const done = i < 2 ? !isReview : isArrived;
                  return (
                    <div key={label} className="flex flex-col items-center gap-1.5">
                      <span
                        className={cn(
                          'flex h-6 w-6 items-center justify-center rounded-full border',
                          done
                            ? 'border-emerald bg-emerald text-white'
                            : 'border-border bg-surface text-muted'
                        )}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="text-[10px] font-medium text-muted">{label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl border border-border bg-surface p-3 text-left text-xs">
                <p className="font-semibold text-ink">Arrival desk</p>
                <p className="mt-0.5 text-muted">
                  {hospital?.contactLabel ?? 'Main receiving desk (Demo)'}
                </p>
              </div>
            </div>
          </PhoneFrame>
        </div>
      </div>
    </AppShell>
  );
}
