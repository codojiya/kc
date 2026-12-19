'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle2, Clock3, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/demo/AppShell';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn, formatRelativeAge } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';

export function FamilyPage() {
  const params = useParams<{ caseId: string }>();
  const caseId = params?.caseId;
  const dataset = useDemoStore((s) => s.dataset);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const record =
    dataset.cases.find((c) => c.id === caseId) ||
    dataset.cases.find((c) => c.id === 'GH-0427') ||
    dataset.cases[0];

  const hospital = dataset.hospitals.find((h) => h.id === record.assignedHospitalId);

  const isReview = record.status === 'needs_review';
  const isConfirmed =
    record.status === 'accepted' ||
    record.status === 'preparation' ||
    record.status === 'en_route' ||
    record.status === 'arrived' ||
    record.status === 'handed_over';
  const isArrived = record.status === 'arrived' || record.status === 'handed_over';

  // Presentation-level minimization: intentionally NO diagnosis, age, vitals,
  // clinical notes, or resource shortage details rendered anywhere in this view.
  return (
    <AppShell
      title="On the way to care."
      subtitle="Simplified journey tracking · Fictional demo destination and estimated arrival."
      defaultRole="family"
      showScenarioBar={false}
    >
      <div className="mx-auto max-w-[460px]">
        <section className="rounded-frame border border-border bg-surface p-6 sm:p-8 text-center shadow-soft">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage text-emerald">
            {isReview ? (
              <Clock3 className="h-7 w-7 text-warning-fg" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            )}
          </div>

          <h2 className="mt-5 font-display text-3xl sm:text-4xl text-ink leading-tight">
            {isReview
              ? 'Updating the journey'
              : hospital?.name ?? 'Receiving hospital'}
          </h2>
          <p className="mt-1.5 text-sm font-medium text-emerald">
            {isReview
              ? 'The team is updating the journey.'
              : isArrived
              ? 'Arrived at destination'
              : isConfirmed
              ? 'Hospital confirmed'
              : 'Confirmation in progress'}
          </p>

          <div className="mt-6 rounded-2xl border border-border bg-canvas py-5 px-4">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
              Estimated arrival
            </p>
            <p className="mt-1 font-sans text-4xl font-semibold tracking-tight text-ink">
              {isArrived
                ? 'Arrived'
                : isReview
                ? 'Updating…'
                : `ETA ${record.etaMinutes} min`}
            </p>
            <p className="mt-2 text-xs text-muted">
              {isReview
                ? 'We will show the updated arrival window shortly.'
                : 'The receiving team has been informed.'}
            </p>
          </div>

          {/* Simple Progress Steps */}
          <div className="mt-7 grid grid-cols-3 gap-2">
            {[
              { label: 'Destination confirmed', done: isConfirmed && !isReview },
              { label: 'On the way', done: isConfirmed && !isReview },
              { label: 'Arrival', done: isArrived },
            ].map((step) => (
              <div key={step.label} className="flex flex-col items-center gap-2">
                <span
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full border',
                    step.done
                      ? 'border-emerald bg-emerald text-white'
                      : 'border-border bg-canvas text-muted'
                  )}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium leading-tight text-ink/85">
                  {step.label}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-7">
            <Button
              size="lg"
              variant="secondary"
              className="w-full"
              onClick={() => setDetailsOpen(true)}
            >
              View arrival details
            </Button>
          </div>

          <p className="mt-4 text-xs text-muted">
            Demo tracking · Sample journey · Last updated {formatRelativeAge(record.updatedAt)}
          </p>
        </section>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
          Clinical details are intentionally omitted in the family view.
        </div>
      </div>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Arrival details</DialogTitle>
            <DialogDescription>
              Simulated destination summary for journey {record.id}.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-2.5 rounded-xl border border-border bg-canvas p-4 text-sm text-ink">
            <p>
              <strong>Destination:</strong>{' '}
              {isReview ? 'Updating with care team' : hospital?.name ?? 'Demo hospital'}
            </p>
            <p>
              <strong>Area:</strong> {hospital?.zone ?? 'Mumbai (Simulated)'}
            </p>
            <p>
              <strong>Arrival desk:</strong> {hospital?.contactLabel ?? 'Main receiving desk (Demo)'}
            </p>
            <p className="text-xs text-muted pt-1">
              Note: This is a fictional hackathon demonstration. Do not rely on it for real travel
              or emergency care.
            </p>
          </div>
          <div className="mt-5 flex justify-end">
            <Button onClick={() => setDetailsOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
