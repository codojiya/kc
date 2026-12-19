'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  MessageSquarePlus,
  Pause,
  Play,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/demo/AppShell';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { MumbaiRouteMap } from '@/components/ui/mumbai-route-map';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatRelativeAge } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';

export function AmbulancePage() {
  const router = useRouter();
  const dataset = useDemoStore((s) => s.dataset);
  const toggleJourneyPlayback = useDemoStore((s) => s.toggleJourneyPlayback);
  const markArrived = useDemoStore((s) => s.markArrived);
  const updateCaseNote = useDemoStore((s) => s.updateCaseNote);
  const switchRole = useDemoStore((s) => s.switchRole);

  const [updateOpen, setUpdateOpen] = useState(false);
  const [noteInput, setNoteInput] = useState('');

  const activeCase =
    dataset.cases.find((c) => c.id === dataset.selectedCaseId && !c.isCompleted) ||
    dataset.cases.find((c) => c.id === 'GH-0427') ||
    dataset.cases[0];

  const hospital = dataset.hospitals.find((h) => h.id === activeCase.assignedHospitalId);

  const handleSaveNote = (e: FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    updateCaseNote(activeCase.id, noteInput);
    setNoteInput('');
    setUpdateOpen(false);
  };

  return (
    <AppShell
      title="Your next destination."
      subtitle={`Crew workspace · ${activeCase.ambulanceId} (simulated unit, no GPS required)`}
      defaultRole="ambulance"
    >
      <div className="mx-auto max-w-[680px] space-y-4">
        {/* Destination & Status Card */}
        <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {activeCase.id} · Simulated case
              </p>
              <h2 className="mt-1 font-display text-3xl text-ink leading-tight">
                {hospital?.name ?? activeCase.assignedHospitalId}
              </h2>
            </div>
            <StatusBadge status={activeCase.status} />
          </div>

          {activeCase.status === 'needs_review' && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E7D49A] bg-warning-bg p-3.5 text-xs text-warning-fg"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Receiving hospital readiness changed. Await dispatch review before changing
                destination.
              </span>
            </div>
          )}

          {/* Large ETA */}
          <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-border pt-4">
            <div className="flex items-center gap-2 text-ink">
              <Clock3 className="h-5 w-5 text-emerald" aria-hidden="true" />
              <span className="font-sans text-3xl sm:text-4xl font-semibold tracking-tight">
                {activeCase.status === 'arrived'
                  ? 'Arrived'
                  : activeCase.status === 'handed_over'
                  ? 'Handed over'
                  : `ETA ${activeCase.etaMinutes} min`}
              </span>
            </div>
            {activeCase.routeVariant === 'alternate' && (
              <span className="rounded-full bg-warning-bg border border-[#E7D49A] px-2.5 py-1 text-[11px] font-medium text-warning-fg">
                Alternate route
              </span>
            )}
          </div>

          {/* Local SVG Route Map */}
          <MumbaiRouteMap
            hospitals={dataset.hospitals}
            activeCase={activeCase}
            roadClosureActive={dataset.scenario.roadClosureActive}
            showAllPins={false}
            className="mt-4"
          />

          {/* Receiving preparedness strip */}
          <div className="mt-4 rounded-xl border border-border bg-sage/60 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-forest shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-ink">
                  {activeCase.preparationStarted
                    ? 'Receiving team ready'
                    : 'Awaiting preparation confirmation'}
                </p>
                <p className="text-xs text-muted">
                  Last update {formatRelativeAge(activeCase.updatedAt)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                switchRole('hospital');
                router.push('/demo/hospital');
              }}
              className="text-xs font-medium text-forest hover:underline shrink-0"
            >
              Receiving view
            </button>
          </div>

          {/* Primary Mobile-Friendly Controls */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Button
              size="lg"
              variant={activeCase.journeyRunning ? 'warning' : 'primary'}
              disabled={
                activeCase.status === 'arrived' ||
                activeCase.status === 'handed_over' ||
                activeCase.status === 'needs_review'
              }
              onClick={() => toggleJourneyPlayback(activeCase.id)}
            >
              {activeCase.journeyRunning ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  Pause journey
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Start journey
                </>
              )}
            </Button>

            <Button
              size="lg"
              variant="secondary"
              onClick={() => setUpdateOpen(true)}
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              Update case
            </Button>
          </div>

          <div className="mt-2.5">
            <Button
              size="lg"
              variant="emerald"
              className="w-full"
              disabled={activeCase.status === 'arrived' || activeCase.status === 'handed_over'}
              onClick={() => markArrived(activeCase.id)}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {activeCase.status === 'arrived'
                ? 'Arrived (handover pending)'
                : activeCase.status === 'handed_over'
                ? 'Handover completed'
                : 'Mark arrived'}
            </Button>
          </div>
        </section>

        {/* Latest Note */}
        <div className="rounded-card border border-border bg-surface p-4 text-sm text-muted">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink mb-1">
            Latest simulated crew note
          </p>
          <p>{activeCase.crewNote}</p>
        </div>
      </div>

      {/* Update Case Dialog */}
      <Dialog open={updateOpen} onOpenChange={setUpdateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update case {activeCase.id}</DialogTitle>
            <DialogDescription>
              Log a short fictional crew update in this browser session. No real patient data.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveNote} className="mt-4 space-y-4">
            <textarea
              rows={3}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Example: Approaching coastal connector, ETA steady (simulated)."
              className="w-full rounded-xl border border-border bg-canvas p-3 text-sm text-ink placeholder:text-muted focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/25"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setUpdateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save demo update</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
