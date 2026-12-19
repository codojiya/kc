'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Heart,
  Hospital as HospitalIcon,
  Navigation,
  ShieldAlert,
} from 'lucide-react';
import { AppShell } from '@/components/demo/AppShell';
import { Button } from '@/components/ui/button';
import { MumbaiRouteMap } from '@/components/ui/mumbai-route-map';
import { StatusBadge } from '@/components/ui/status-badge';
import { getPathwayLabel } from '@/lib/status';
import { formatClockTime, formatRelativeAge } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';

export function CaseDetailPage() {
  const params = useParams<{ caseId: string }>();
  const caseId = params?.caseId;
  const router = useRouter();

  const dataset = useDemoStore((s) => s.dataset);
  const acceptCase = useDemoStore((s) => s.acceptCase);
  const requestHospital = useDemoStore((s) => s.requestHospital);
  const switchRole = useDemoStore((s) => s.switchRole);

  const record =
    dataset.cases.find((c) => c.id === caseId) ||
    dataset.cases.find((c) => c.id === 'GH-0427') ||
    dataset.cases[0];

  const hospital = dataset.hospitals.find((h) => h.id === record.assignedHospitalId);
  const pendingHospital = record.pendingHospitalId
    ? dataset.hospitals.find((h) => h.id === record.pendingHospitalId)
    : undefined;

  const caseEvents = dataset.events.filter((e) => e.caseId === record.id);

  return (
    <AppShell
      title={`Case ${record.id}`}
      subtitle="Structured synthetic case details, receiving state and event timeline."
      defaultRole="dispatcher"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/demo/dispatch"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to dispatch overview
        </Link>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              switchRole('family');
              router.push(`/demo/family/${record.id}`);
            }}
          >
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            Family view
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              switchRole('ambulance');
              router.push('/demo/ambulance');
            }}
          >
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            Crew view
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* Core Summary */}
          <div className="rounded-card border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-border bg-canvas px-2.5 py-1 text-[11px] font-semibold tracking-wide text-muted">
                SIMULATED PATIENT
              </span>
              <StatusBadge status={record.status} />
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted">Synthetic profile</p>
                <p className="mt-0.5 text-base font-semibold text-ink">
                  {record.patientLabel} · Age {record.age ?? 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Crew-reported presentation</p>
                <p className="mt-0.5 text-base font-semibold text-ink">{record.complaint}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Pathway tag</p>
                <p className="mt-0.5 text-sm font-medium text-ink">
                  {getPathwayLabel(record.pathway)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Assigned ambulance</p>
                <p className="mt-0.5 text-sm font-medium text-ink">{record.ambulanceId}</p>
              </div>
            </div>

            <div className="mt-5 border-t border-border pt-4">
              <p className="text-xs font-medium text-muted mb-2">Requested demo resources</p>
              <div className="flex flex-wrap gap-2">
                {record.requestedResources.map((res) => (
                  <span
                    key={res}
                    className="rounded-full border border-border bg-sage px-3 py-1 text-xs font-medium text-forest"
                  >
                    {res}
                  </span>
                ))}
              </div>
            </div>

            {/* Plain-language matching note */}
            <div className="mt-5 rounded-xl border border-border bg-canvas p-4 flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
              <div className="text-xs leading-relaxed text-muted">
                <p className="font-semibold text-ink">Transparent demo matching note</p>
                <p className="mt-0.5">
                  This prototype matches static scenario pathway tags ({getPathwayLabel(record.pathway)})
                  against simulated resource toggles and observation freshness. It does not offer
                  medical diagnosis or clinical advice.
                </p>
              </div>
            </div>
          </div>

          <MumbaiRouteMap
            hospitals={dataset.hospitals}
            activeCase={record}
            roadClosureActive={dataset.scenario.roadClosureActive}
          />
        </div>

        {/* Right: Receiving Status + Event Timeline */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-card border border-border bg-surface p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              <HospitalIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Receiving hospital
            </div>
            <p className="mt-2 font-display text-3xl text-ink leading-tight">
              {hospital?.name ?? record.assignedHospitalId}
            </p>
            <p className="mt-1 text-sm text-muted">
              Sample ETA:{' '}
              <strong className="text-ink">
                {record.status === 'arrived'
                  ? 'Arrived'
                  : record.status === 'handed_over'
                  ? 'Handed over'
                  : `${record.etaMinutes} min`}
              </strong>{' '}
              · Last updated {formatRelativeAge(record.updatedAt)}
            </p>

            {pendingHospital && (
              <div className="mt-4 rounded-xl border border-[#E7D49A] bg-warning-bg p-3 text-xs text-warning-fg">
                Pending request sent to <strong>{pendingHospital.name}</strong>. It remains
                awaiting response until accepted.
                <div className="mt-2">
                  <Button
                    size="sm"
                    variant="emerald"
                    onClick={() => acceptCase(record.id, pendingHospital.id)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Accept as {pendingHospital.shortName}
                  </Button>
                </div>
              </div>
            )}

            {record.status === 'needs_review' && !pendingHospital && (
              <div className="mt-4">
                <Button
                  size="sm"
                  onClick={() => requestHospital(record.id, 'H004')}
                >
                  Request Eastbank Demo (H004)
                </Button>
              </div>
            )}

            {record.crewNote && (
              <p className="mt-4 border-t border-border pt-3 text-xs text-muted leading-relaxed">
                <strong className="text-ink">Latest note:</strong> {record.crewNote}
              </p>
            )}
          </div>

          <div className="rounded-card border border-border bg-surface p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-ink">Case event timeline</h2>
              <Clock3 className="h-4 w-4 text-muted" aria-hidden="true" />
            </div>

            {caseEvents.length === 0 ? (
              <p className="text-sm text-muted">No events recorded for this case yet.</p>
            ) : (
              <ol className="space-y-4 border-l border-border pl-4">
                {caseEvents.map((ev) => (
                  <li key={ev.id} className="relative">
                    <span
                      className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-emerald"
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">{ev.title}</p>
                      <span className="text-[11px] text-muted">
                        {formatClockTime(ev.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted leading-relaxed">{ev.detail}</p>
                    <p className="mt-0.5 text-[11px] text-forest">{ev.actorLabel}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
