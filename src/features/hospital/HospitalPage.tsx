'use client';

import { useState } from 'react';
import * as Switch from '@radix-ui/react-switch';
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  PhoneOff,
  Stethoscope,
  Users,
  XCircle,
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
import { StatusBadge } from '@/components/ui/status-badge';
import { formatClockTime, formatRelativeAge } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';
import type { ReadinessResourceKey } from '@/types/domain';

const DECLINE_REASONS = [
  'Receiving bay temporarily occupied (demo)',
  'Required specialist team currently committed (demo)',
  'Imaging equipment offline for maintenance (demo)',
];

export function HospitalPage() {
  const dataset = useDemoStore((s) => s.dataset);
  const acceptCase = useDemoStore((s) => s.acceptCase);
  const declineCase = useDemoStore((s) => s.declineCase);
  const markPreparationStarted = useDemoStore((s) => s.markPreparationStarted);
  const markHandedOver = useDemoStore((s) => s.markHandedOver);
  const toggleHospitalResource = useDemoStore((s) => s.toggleHospitalResource);

  const [contactOpen, setContactOpen] = useState(false);
  const [declineTargetId, setDeclineTargetId] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState(DECLINE_REASONS[0]);

  const hospital =
    dataset.hospitals.find((h) => h.id === 'H001') || dataset.hospitals[0];

  const activeCases = dataset.cases.filter((c) => !c.isCompleted);
  const primaryCase =
    activeCases.find((c) => c.id === 'GH-0427') || activeCases[0];
  const pendingRequests = activeCases.filter(
    (c) => c.status === 'pending' || Boolean(c.pendingHospitalId)
  );

  const resourceRows: { key: ReadinessResourceKey; label: string; sub: string; icon: typeof Users }[] = [
    {
      key: 'receivingBay',
      label: 'Receiving bay',
      sub: 'Dedicated arrival bay tag',
      icon: Stethoscope,
    },
    {
      key: 'traumaTeam',
      label: 'Trauma team',
      sub: 'Receiving specialists on standby',
      icon: Users,
    },
    {
      key: 'imaging',
      label: 'Imaging',
      sub: 'Diagnostic readiness tag',
      icon: Clock3,
    },
  ];

  const recentEvents = dataset.events
    .filter((e) => e.caseId === primaryCase?.id)
    .slice(0, 4);

  return (
    <AppShell
      title="Ready for the next arrival."
      subtitle={`Viewing ${hospital.name} (fictional) · Readiness toggles and incoming pre-alerts update all same-browser tabs.`}
      defaultRole="hospital"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Incoming & Accepted Case Cards */}
        <div className="lg:col-span-7 space-y-4">
          {primaryCase && (
            <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-ink">
                      Incoming case {primaryCase.id}
                    </h2>
                    <StatusBadge status={primaryCase.status} />
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    SIMULATED PATIENT
                  </p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => setContactOpen(true)}>
                  <PhoneOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Contact crew (demo)
                </Button>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/90">
                <span>
                  Age <strong>{primaryCase.age ?? 'N/A'}</strong>
                </span>
                <span className="text-border">|</span>
                <span>{primaryCase.complaint}</span>
              </div>

              {/* Large ETA Panel */}
              <div
                className={
                  primaryCase.status === 'needs_review'
                    ? 'mt-4 rounded-xl border border-[#E7D49A] bg-warning-bg p-4 text-warning-fg'
                    : 'mt-4 rounded-xl border border-emerald/25 bg-sage p-4 text-forest'
                }
              >
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em]">
                  {primaryCase.status === 'needs_review' ? (
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Clock3 className="h-4 w-4" aria-hidden="true" />
                  )}
                  {primaryCase.status === 'needs_review'
                    ? 'Needs review · Resource withdrawn'
                    : 'Sample arrival estimate'}
                </div>
                <p className="mt-1 font-sans text-3xl font-semibold tracking-tight">
                  {primaryCase.status === 'arrived'
                    ? 'Arrived'
                    : primaryCase.status === 'handed_over'
                    ? 'Handed over'
                    : `ETA ${primaryCase.etaMinutes} min`}
                </p>
                <p className="mt-1 text-xs opacity-90">
                  Requested: {primaryCase.requestedResources.join(', ')}
                </p>
              </div>

              {/* Case Actions */}
              <div className="mt-4 flex flex-wrap gap-2">
                {primaryCase.status === 'pending' && (
                  <>
                    <Button
                      variant="emerald"
                      onClick={() => acceptCase(primaryCase.id)}
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Accept case
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => setDeclineTargetId(primaryCase.id)}
                    >
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      Decline
                    </Button>
                  </>
                )}

                {(primaryCase.status === 'accepted' || primaryCase.status === 'en_route') && (
                  <Button
                    variant={primaryCase.preparationStarted ? 'secondary' : 'emerald'}
                    onClick={() => markPreparationStarted(primaryCase.id)}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {primaryCase.preparationStarted
                      ? 'Preparation started'
                      : 'Start preparation'}
                  </Button>
                )}

                {primaryCase.status === 'arrived' && (
                  <Button variant="primary" onClick={() => markHandedOver(primaryCase.id)}>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Mark handed over
                  </Button>
                )}
              </div>

              {/* Latest updates */}
              <div className="mt-6 border-t border-border pt-4">
                <h3 className="text-sm font-semibold text-ink mb-3">Latest updates</h3>
                <ul className="space-y-2.5">
                  {recentEvents.map((ev) => (
                    <li
                      key={ev.id}
                      className="flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald"
                          aria-hidden="true"
                        />
                        <span className="text-ink/90">{ev.title}</span>
                      </div>
                      <span className="shrink-0 text-muted">
                        {formatClockTime(ev.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Other Pending Requests */}
          {pendingRequests.length > 0 && (
            <section className="rounded-card border border-border bg-surface p-5">
              <h2 className="text-sm font-semibold text-ink mb-3">
                Pending pre-alert queue ({pendingRequests.length})
              </h2>
              <div className="space-y-3">
                {pendingRequests.map((c) => {
                  const targetHospital = dataset.hospitals.find(
                    (h) => h.id === (c.pendingHospitalId || c.assignedHospitalId)
                  );
                  return (
                    <div
                      key={c.id}
                      className="rounded-xl border border-border bg-canvas p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-ink">{c.id}</span>
                          <StatusBadge status={c.status} />
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          Age {c.age ?? 'N/A'} · {c.complaint} · Requested:{' '}
                          {targetHospital?.shortName ?? 'Demo hospital'}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="emerald"
                          onClick={() => acceptCase(c.id, targetHospital?.id)}
                        >
                          Accept case
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setDeclineTargetId(c.id)}
                        >
                          Decline
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right: Readiness Toggles */}
        <aside className="lg:col-span-5 rounded-card border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-ink">Receiving readiness</h2>
              <p className="mt-0.5 text-xs text-muted">{hospital.name} (Demo)</p>
            </div>
            <span className="rounded-full bg-sage px-2.5 py-1 text-[11px] font-medium text-forest">
              {formatRelativeAge(hospital.observedAt)}
            </span>
          </div>

          <div className="mt-5 divide-y divide-border border-y border-border">
            {resourceRows.map((row) => {
              const checked = hospital.resources[row.key];
              const Icon = row.icon;
              return (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div className="flex items-start gap-3">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-ink">{row.label}</p>
                      <p className="text-xs text-muted">
                        {checked ? 'Available' : 'Unavailable'} · {row.sub}
                      </p>
                    </div>
                  </div>
                  <Switch.Root
                    checked={checked}
                    onCheckedChange={() => toggleHospitalResource(hospital.id, row.key)}
                    aria-label={`Toggle ${row.label}`}
                    className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-border transition-colors data-[state=checked]:bg-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2"
                  >
                    <Switch.Thumb className="block h-5 w-5 translate-x-1 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-6" />
                  </Switch.Root>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-muted">
            Turning off Receiving bay or Trauma team while {primaryCase?.id ?? 'a case'} is
            accepted immediately marks it <strong>Needs review</strong> across linked views without
            silently rerouting.
          </p>
        </aside>
      </div>

      {/* Simulated Contact Crew Sheet */}
      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Simulated crew contact</DialogTitle>
            <DialogDescription>
              Demonstration only. No phone call, SMS or external notification is sent from this
              prototype.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 rounded-xl border border-border bg-canvas p-4 text-sm text-ink/90 space-y-1.5">
            <p>
              <strong>Unit:</strong> {primaryCase?.ambulanceId ?? 'AMB-DEMO-01'}
            </p>
            <p>
              <strong>Case:</strong> {primaryCase?.id ?? 'GH-0427'} (synthetic)
            </p>
            <p className="text-xs text-muted pt-1">
              In a real deployment, this would open an authorized operational radio or dispatch
              bridge.
            </p>
          </div>
          <div className="mt-5 flex justify-end">
            <Button onClick={() => setContactOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Decline Reason Dialog */}
      <Dialog
        open={Boolean(declineTargetId)}
        onOpenChange={(open) => {
          if (!open) setDeclineTargetId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Decline pre-alert {declineTargetId}</DialogTitle>
            <DialogDescription>
              Choose a fictional demo reason. Dispatch will see the case marked Declined so an
              alternative hospital can be requested.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-2">
            {DECLINE_REASONS.map((reason) => (
              <label
                key={reason}
                className="flex items-start gap-3 rounded-xl border border-border bg-canvas p-3 text-sm text-ink cursor-pointer hover:bg-sage/60"
              >
                <input
                  type="radio"
                  name="decline-reason"
                  checked={declineReason === reason}
                  onChange={() => setDeclineReason(reason)}
                  className="mt-1 accent-forest"
                />
                <span>{reason}</span>
              </label>
            ))}
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeclineTargetId(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (declineTargetId) declineCase(declineTargetId, declineReason);
                setDeclineTargetId(null);
              }}
            >
              Confirm decline
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
