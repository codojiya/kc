'use client';

import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Compass,
  RotateCcw,
  SlidersHorizontal,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDemoStore } from '@/state/useDemoStore';

export function ScenarioBar() {
  const scenario = useDemoStore((s) => s.dataset.scenario);
  const triggerRoadClosure = useDemoStore((s) => s.triggerRoadClosure);
  const triggerCapacityChange = useDemoStore((s) => s.triggerCapacityChange);
  const requestAlternativeHospital = useDemoStore((s) => s.requestAlternativeHospital);
  const acceptAlternativeHospital = useDemoStore((s) => s.acceptAlternativeHospital);
  const toggleOfflineSimulation = useDemoStore((s) => s.toggleOfflineSimulation);
  const startGuidedDemo = useDemoStore((s) => s.startGuidedDemo);
  const resetDemo = useDemoStore((s) => s.resetDemo);

  const gh0427 = useDemoStore((s) => s.dataset.cases.find((c) => c.id === 'GH-0427'));
  const pendingAlt = gh0427?.pendingHospitalId === 'H004';

  return (
    <section
      aria-label="Demo scenario controls"
      className="rounded-card border border-border bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-start gap-2.5 min-w-0">
          <SlidersHorizontal className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-ink">Demo controls</p>
            <p className="text-xs text-muted">
              Simulate common coordination scenarios locally across same-browser tabs.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={startGuidedDemo}>
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Guided demo
          </Button>
          <Button
            size="sm"
            variant={scenario.roadClosureActive ? 'warning' : 'secondary'}
            onClick={triggerRoadClosure}
          >
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            {scenario.roadClosureActive ? 'Restore road' : 'Road closure'}
          </Button>
          <Button
            size="sm"
            variant={scenario.capacityChanged ? 'warning' : 'secondary'}
            onClick={triggerCapacityChange}
          >
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Capacity change
          </Button>
          <Button
            size="sm"
            variant={pendingAlt ? 'warning' : 'secondary'}
            onClick={() => requestAlternativeHospital('GH-0427', 'H004')}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            Request alt (H004)
          </Button>
          <Button
            size="sm"
            variant={pendingAlt ? 'emerald' : 'secondary'}
            onClick={() => acceptAlternativeHospital('GH-0427', 'H004')}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Accept alt (H004)
          </Button>
          <Button
            size="sm"
            variant={scenario.offlineSimulated ? 'warning' : 'secondary'}
            onClick={toggleOfflineSimulation}
          >
            {scenario.offlineSimulated ? (
              <>
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                Restore connectivity
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                Simulate offline
              </>
            )}
          </Button>
          <Button size="sm" variant="ghost" onClick={resetDemo}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </div>

      {scenario.lastActionNote && (
        <p className="mt-3 border-t border-border pt-2.5 text-xs text-forest">
          Latest simulation: {scenario.lastActionNote}
        </p>
      )}
    </section>
  );
}
