'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Compass, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDemoStore } from '@/state/useDemoStore';

const TOUR_STEPS = [
  {
    title: 'A fresh pending case was opened (GH-0430)',
    body: 'Notice how GH-0430 stays visibly awaiting response until a receiving hospital confirms. Your baseline GH-0427 remains intact.',
    route: '/demo/dispatch',
    actionLabel: 'Inspect GH-0430 details',
    actionRoute: '/demo/cases/GH-0430',
  },
  {
    title: 'Switch to the receiving hospital view',
    body: 'In the hospital workspace, review GH-0430 and accept it explicitly. You can also toggle readiness resources to trigger a Needs review warning.',
    route: '/demo/hospital',
    actionLabel: 'Accept GH-0430 now',
    actionType: 'accept-guided' as const,
  },
  {
    title: 'Follow the ambulance crew route',
    body: 'Watch the mobile-first route screen reflect the confirmed destination and ETA. Start the simulated journey or mark arrival.',
    route: '/demo/ambulance',
    actionLabel: 'Open ambulance view',
    actionRoute: '/demo/ambulance',
  },
  {
    title: 'See the minimized family view',
    body: 'Families see confirmation, destination and ETA — without clinical details, age or resource shortages.',
    route: '/demo/family/GH-0430',
    actionLabel: 'Open family view',
    actionRoute: '/demo/family/GH-0430',
  },
];

export function GuidedTourBanner() {
  const router = useRouter();
  const step = useDemoStore((s) => s.dataset.scenario.guidedTourStep);
  const setGuidedTourStep = useDemoStore((s) => s.setGuidedTourStep);
  const closeGuidedDemo = useDemoStore((s) => s.closeGuidedDemo);
  const acceptCase = useDemoStore((s) => s.acceptCase);
  const guidedCase = useDemoStore((s) => s.dataset.cases.find((c) => c.id === 'GH-0430'));

  const clampedStep = Math.min(TOUR_STEPS.length - 1, Math.max(0, step));
  const current = TOUR_STEPS[clampedStep];

  const handleNext = () => {
    if (clampedStep >= TOUR_STEPS.length - 1) {
      closeGuidedDemo();
      return;
    }
    const nextIdx = clampedStep + 1;
    setGuidedTourStep(nextIdx);
    router.push(TOUR_STEPS[nextIdx].route);
  };

  const handleBack = () => {
    if (clampedStep <= 0) return;
    const prevIdx = clampedStep - 1;
    setGuidedTourStep(prevIdx);
    router.push(TOUR_STEPS[prevIdx].route);
  };

  return (
    <aside
      aria-label="Guided demo walkthrough"
      className="rounded-card border border-emerald/40 bg-sage/85 p-4 sm:p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-forest">
            <Compass className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
            Guided demo · Step {clampedStep + 1} of {TOUR_STEPS.length}
          </div>
          <h2 className="text-[15px] font-semibold text-ink">{current.title}</h2>
          <p className="text-sm text-muted max-w-[66ch]">{current.body}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {current.actionType === 'accept-guided' &&
            guidedCase &&
            guidedCase.status === 'pending' && (
              <Button
                size="sm"
                variant="emerald"
                onClick={() => acceptCase('GH-0430', 'H004')}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {current.actionLabel}
              </Button>
            )}
          <Button
            size="sm"
            variant="secondary"
            disabled={clampedStep === 0}
            onClick={handleBack}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back
          </Button>
          <Button size="sm" onClick={handleNext}>
            {clampedStep === TOUR_STEPS.length - 1 ? 'Finish' : 'Next'}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={closeGuidedDemo}
            aria-label="Skip guided demo"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Skip
          </Button>
        </div>
      </div>
    </aside>
  );
}
