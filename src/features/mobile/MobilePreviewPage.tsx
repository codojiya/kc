'use client';

import { useState } from 'react';
import {
  Ambulance,
  CheckCircle2,
  Clock3,
  Heart,
  Pause,
  Play,
  ShieldCheck,
  Smartphone,
  Wifi,
} from 'lucide-react';
import { AppShell } from '@/components/demo/AppShell';
import { BrandWordmark } from '@/components/ui/brand';
import { Button } from '@/components/ui/button';
import { MumbaiRouteMap } from '@/components/ui/mumbai-route-map';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn, formatRelativeAge } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';

type DeviceTab = 'crew' | 'family';

export function MobilePreviewPage() {
  const dataset = useDemoStore((s) => s.dataset);
  const toggleJourneyPlayback = useDemoStore((s) => s.toggleJourneyPlayback);
  const markArrived = useDemoStore((s) => s.markArrived);
  const triggerRoadClosure = useDemoStore((s) => s.triggerRoadClosure);

  const [tab, setTab] = useState<DeviceTab>('crew');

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
      subtitle="Interactive phone mockup live-synced to the browser demo state — switch between Crew and Family views."
      defaultRole="ambulance"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Controls & Storytelling */}
        <div className="lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-forest">
            <Smartphone className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
            Live interactive mockup · Not a native app store build
          </div>

          <p className="text-[15px] leading-relaxed text-muted">
            Toggle between the <strong>Ambulance Crew</strong> companion and the{' '}
            <strong>Family Tracking</strong> experience. Every tap updates the same local state as
            the Dispatcher and Hospital workspaces.
          </p>

          <div className="flex flex-wrap gap-2">
            <Button
              variant={tab === 'crew' ? 'primary' : 'secondary'}
              onClick={() => setTab('crew')}
            >
              <Ambulance className="h-4 w-4" aria-hidden="true" />
              Crew app mockup
            </Button>
            <Button
              variant={tab === 'family' ? 'primary' : 'secondary'}
              onClick={() => setTab('family')}
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              Family app mockup
            </Button>
          </div>

          <div className="rounded-card border border-border bg-surface p-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Try live device reactions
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
            <p className="text-xs text-muted">
              Active case: <strong className="text-ink">{activeCase.id}</strong> ·{' '}
              {hospital?.name ?? activeCase.assignedHospitalId}
            </p>
          </div>
        </div>

        {/* Right: Realistic Phone Frame */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="relative w-full max-w-[356px] rounded-[46px] border-[10px] border-[#1E241E] bg-[#1E241E] shadow-frame">
            {/* Inner Screen */}
            <div className="overflow-hidden rounded-[36px] bg-canvas text-ink flex flex-col min-h-[650px]">
              {/* iOS-style Status Bar & Dynamic Island */}
              <div className="relative flex items-center justify-between px-6 pt-3 pb-2 text-[11px] font-semibold text-ink">
                <span>9:41</span>
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-2.5 h-6 w-24 -translate-x-1/2 rounded-full bg-[#1E241E]"
                />
                <span className="inline-flex items-center gap-1.5 text-ink/85">
                  <Wifi className="h-3 w-3" aria-hidden="true" />
                  <span className="inline-block h-2.5 w-5 rounded-[3px] border border-ink/70 p-[1.5px]">
                    <span className="block h-full w-3/4 rounded-[1px] bg-ink" />
                  </span>
                </span>
              </div>

              {/* App Header */}
              <div className="flex items-center justify-between px-5 py-2.5 border-b border-border/70">
                <BrandWordmark tone="dark" size="sm" />
                <span className="rounded-full bg-sage px-2.5 py-0.5 text-[10px] font-semibold text-forest">
                  {tab === 'crew' ? 'Crew · Demo' : 'Family · Demo'}
                </span>
              </div>

              {/* Screen Content */}
              <div className="flex-1 p-5 flex flex-col">
                {tab === 'crew' ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                        {activeCase.id}
                      </span>
                      <StatusBadge status={activeCase.status} />
                    </div>
                    <h2 className="mt-2 font-display text-[30px] leading-[1.06] text-ink">
                      Your next destination.
                    </h2>
                    <p className="mt-1 text-xs font-medium text-forest">
                      {hospital?.name ?? activeCase.assignedHospitalId}
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-ink">
                      <Clock3 className="h-4 w-4 text-emerald" aria-hidden="true" />
                      <span className="font-sans text-3xl font-semibold tracking-tight">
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
                      className="mt-4"
                    />

                    <div className="mt-4 rounded-xl border border-border bg-surface p-3 text-xs">
                      <p className="font-semibold text-ink">
                        {activeCase.preparationStarted
                          ? 'Receiving team ready'
                          : 'Awaiting hospital confirmation'}
                      </p>
                      <p className="mt-0.5 text-muted">
                        Updated {formatRelativeAge(activeCase.updatedAt)}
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
                  </>
                ) : (
                  <div className="flex-1 flex flex-col justify-between text-center pt-4">
                    <div>
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage text-emerald">
                        <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <h2 className="mt-4 font-display text-[32px] leading-[1.06] text-ink">
                        On the way to care.
                      </h2>
                      <p className="mt-1 text-sm font-medium text-emerald">
                        {isReview
                          ? 'The team is updating the journey.'
                          : isArrived
                          ? 'Arrived at destination'
                          : 'Hospital confirmed'}
                      </p>

                      <div className="mt-5 rounded-2xl border border-border bg-surface p-5">
                        <p className="text-sm font-semibold text-ink">
                          {isReview ? 'Updating destination' : hospital?.name}
                        </p>
                        <p className="mt-2 font-sans text-3xl font-semibold text-ink">
                          {isArrived
                            ? 'Arrived'
                            : isReview
                            ? 'Updating…'
                            : `ETA ${activeCase.etaMinutes} min`}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {isReview
                            ? 'Updated arrival window coming shortly.'
                            : 'The receiving team has been informed.'}
                        </p>
                      </div>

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
                    </div>

                    <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-muted">
                      <ShieldCheck className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                      No clinical details shown here.
                    </div>
                  </div>
                )}
              </div>

              {/* Home Indicator */}
              <div className="pb-2.5 pt-2 flex justify-center">
                <span aria-hidden="true" className="h-1 w-28 rounded-full bg-ink/20" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
