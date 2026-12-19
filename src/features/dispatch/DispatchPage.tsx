'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Hospital as HospitalIcon,
  Pause,
  Play,
  Plus,
} from 'lucide-react';
import { AppShell } from '@/components/demo/AppShell';
import { AiAssistPanel } from '@/components/demo/AiAssistPanel';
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
import {
  evaluateHospitalForCase,
  getActiveCasesCount,
  getAwaitingCount,
  getPathwayLabel,
  getToneClasses,
} from '@/lib/status';
import { cn, formatRelativeAge } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';
import type { PathwayTag } from '@/types/domain';

export function DispatchPage() {
  const router = useRouter();
  const dataset = useDemoStore((s) => s.dataset);
  const selectCase = useDemoStore((s) => s.selectCase);
  const createCase = useDemoStore((s) => s.createCase);
  const requestHospital = useDemoStore((s) => s.requestHospital);
  const toggleJourneyPlayback = useDemoStore((s) => s.toggleJourneyPlayback);
  const switchRole = useDemoStore((s) => s.switchRole);

  const [newCaseOpen, setNewCaseOpen] = useState(false);
  const [newAge, setNewAge] = useState('44');
  const [newComplaint, setNewComplaint] = useState('Major trauma · Crew-reported');
  const [newPathway, setNewPathway] = useState<PathwayTag>('trauma');
  const [newHospitalId, setNewHospitalId] = useState('H004');
  const [newAmbulanceId, setNewAmbulanceId] = useState('AMB-DEMO-02');
  const [selectedMapHospitalId, setSelectedMapHospitalId] = useState<string | undefined>(undefined);

  const activeCases = useMemo(
    () => dataset.cases.filter((c) => !c.isCompleted),
    [dataset.cases]
  );

  const selectedCase = useMemo(() => {
    return (
      dataset.cases.find((c) => c.id === dataset.selectedCaseId) ||
      activeCases[0] ||
      dataset.cases[0]
    );
  }, [dataset.cases, dataset.selectedCaseId, activeCases]);

  const rankedHospitals = useMemo(() => {
    const order = ['H001', 'H002', 'H003', 'H004', 'H005', 'H006', 'H007', 'H008'];
    return [...dataset.hospitals]
      .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
      .slice(0, 4);
  }, [dataset.hospitals]);

  const activeCount = getActiveCasesCount(dataset.cases);
  const awaitingCount = getAwaitingCount(dataset.cases);
  const hospitalCount = dataset.hospitals.length;

  const handleCreateCase = (e: FormEvent) => {
    e.preventDefault();
    const parsedAge = Number.parseInt(newAge, 10);
    const createdId = createCase({
      age: Number.isFinite(parsedAge) ? parsedAge : null,
      complaint: newComplaint,
      pathway: newPathway,
      requestedResources:
        newPathway === 'trauma'
          ? ['Receiving bay', 'Trauma team', 'Imaging']
          : ['Receiving bay'],
      hospitalId: newHospitalId,
      ambulanceId: newAmbulanceId,
    });
    setNewCaseOpen(false);
    selectCase(createdId);
  };

  const assignedHospital = dataset.hospitals.find(
    (h) => h.id === selectedCase?.assignedHospitalId
  );

  const timelineSteps = [
    { label: 'Case created', done: true },
    {
      label: 'Hospital accepted',
      done: Boolean(selectedCase?.acceptedAt) && selectedCase?.status !== 'declined',
    },
    {
      label:
        selectedCase?.status === 'arrived' || selectedCase?.status === 'handed_over'
          ? 'Arrived'
          : selectedCase?.status === 'needs_review'
          ? 'Needs review'
          : 'En route',
      done:
        selectedCase?.status === 'en_route' ||
        selectedCase?.status === 'arrived' ||
        selectedCase?.status === 'handed_over',
    },
    {
      label: 'Handover',
      done: selectedCase?.status === 'handed_over',
    },
  ];

  return (
    <AppShell
      title="A clearer path to care."
      subtitle="Compare hospital readiness, manage pre-alerts and track simulated Mumbai routes."
      defaultRole="dispatcher"
    >
      {/* Metrics Row (derived directly from store) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-card border border-border bg-surface p-4 flex items-center gap-3.5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage text-forest">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-sans text-2xl font-semibold leading-none text-ink">
              {activeCount}
            </p>
            <p className="mt-1 text-xs font-medium text-muted">Active cases</p>
          </div>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 flex items-center gap-3.5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage text-forest">
            <HospitalIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-sans text-2xl font-semibold leading-none text-ink">
              {hospitalCount}
            </p>
            <p className="mt-1 text-xs font-medium text-muted">Demo hospitals</p>
          </div>
        </div>
        <div className="rounded-card border border-border bg-surface p-4 flex items-center gap-3.5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-warning-bg text-warning-fg">
            <Clock3 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-sans text-2xl font-semibold leading-none text-ink">
              {awaitingCount}
            </p>
            <p className="mt-1 text-xs font-medium text-muted">Awaiting response</p>
          </div>
        </div>
      </div>

      {/* Case Selector Strip + Primary Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Active cases">
          {activeCases.map((c) => {
            const active = c.id === selectedCase?.id;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectCase(c.id)}
                className={cn(
                  'inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 text-xs sm:text-[13px] font-medium transition-colors',
                  active
                    ? 'border-forest bg-forest text-canvas'
                    : 'border-border bg-surface text-ink hover:bg-sage'
                )}
              >
                <span>{c.id}</span>
                <span className={cn('text-[11px]', active ? 'text-mint' : 'text-muted')}>
                  {c.status === 'arrived'
                    ? 'Arrived'
                    : c.status === 'needs_review'
                    ? 'Review'
                    : c.status === 'pending'
                    ? 'Pending'
                    : `${c.etaMinutes}m`}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setNewCaseOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New synthetic case
          </Button>
          {selectedCase && (
            <Button
              size="sm"
              variant={selectedCase.journeyRunning ? 'warning' : 'primary'}
              disabled={
                selectedCase.status === 'arrived' ||
                selectedCase.status === 'handed_over' ||
                selectedCase.status === 'needs_review'
              }
              onClick={() => toggleJourneyPlayback(selectedCase.id)}
            >
              {selectedCase.journeyRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  Pause journey
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Start journey
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Needs Review Warning */}
      {selectedCase?.status === 'needs_review' && (
        <div
          role="alert"
          className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-card border border-[#E7D49A] bg-warning-bg p-4 text-warning-fg"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">
                {selectedCase.id} requires dispatch review
              </p>
              <p className="text-xs leading-relaxed mt-0.5">
                {assignedHospital?.name ?? 'The accepted hospital'} withdrew a required resource.
                Destination is <strong>not</strong> silently rerouted. Request Eastbank Demo
                Hospital (H004) or review alternatives.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="primary"
            className="shrink-0"
            onClick={() => requestHospital(selectedCase.id, 'H004')}
          >
            Request Eastbank (H004)
          </Button>
        </div>
      )}

      {/* Main Grid: 60% Map / 40% Ranked Hospitals */}
      <div className="mt-4 grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-7 space-y-4">
          <MumbaiRouteMap
            hospitals={dataset.hospitals}
            activeCase={selectedCase}
            roadClosureActive={dataset.scenario.roadClosureActive}
            selectedHospitalId={selectedMapHospitalId}
            onSelectHospital={(id) => setSelectedMapHospitalId(id)}
          />

          {/* Compact Selected Case Strip + Milestone Stepper */}
          {selectedCase && (
            <div className="rounded-card border border-border bg-surface p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold text-ink">
                      {selectedCase.id}
                    </span>
                    <StatusBadge status={selectedCase.status} />
                    <span className="rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-muted">
                      SIMULATED PATIENT
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-muted">
                    {selectedCase.patientLabel} · Age {selectedCase.age ?? 'N/A'} ·{' '}
                    {selectedCase.complaint}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      switchRole('hospital');
                      router.push('/demo/hospital');
                    }}
                  >
                    Receiving view
                  </Button>
                  <Button size="sm" asChild>
                    <Link href={`/demo/cases/${selectedCase.id}`}>
                      Open case
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Milestone Stepper */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-border pt-4">
                {timelineSteps.map((st, idx) => (
                  <div key={st.label} className="flex items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold',
                        st.done
                          ? 'border-emerald bg-emerald text-white'
                          : 'border-border bg-canvas text-muted'
                      )}
                    >
                      {st.done ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : idx + 1}
                    </span>
                    <span
                      className={cn(
                        'text-xs font-medium',
                        st.done ? 'text-ink' : 'text-muted'
                      )}
                    >
                      {st.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Ranked Hospital Cards */}
        <div className="xl:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">
              Ranked hospitals ({getPathwayLabel(selectedCase?.pathway || 'trauma')})
            </h2>
            <Link
              href="/demo/hospitals"
              className="text-xs font-medium text-forest hover:underline inline-flex items-center gap-1"
            >
              View all 8
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {rankedHospitals.map((hospital) => {
            const evalInfo = evaluateHospitalForCase(
              hospital,
              selectedCase,
              dataset.scenario.roadClosureActive
            );
            const isSelected = selectedMapHospitalId === hospital.id;

            return (
              <div
                key={hospital.id}
                onClick={() => setSelectedMapHospitalId(hospital.id)}
                className={cn(
                  'rounded-card border bg-surface p-4 transition-colors cursor-pointer',
                  evalInfo.tier === 'accepted'
                    ? 'border-emerald/50 bg-sage/35'
                    : isSelected
                    ? 'border-forest'
                    : 'border-border hover:border-[#C5CCC0]'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-ink truncate">
                      {hospital.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {evalInfo.effectiveEta} min (demo) · {hospital.distanceKm} km · Updated{' '}
                      {formatRelativeAge(hospital.observedAt)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap',
                      getToneClasses(evalInfo.tone)
                    )}
                  >
                    {evalInfo.badge}
                  </span>
                </div>

                <p className="mt-2 text-xs text-ink/80">{evalInfo.reason}</p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {hospital.capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="rounded-full bg-canvas border border-border px-2 py-0.5 text-[11px] font-medium text-muted capitalize"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>

                  {selectedCase &&
                    selectedCase.assignedHospitalId !== hospital.id &&
                    selectedCase.pendingHospitalId !== hospital.id &&
                    evalInfo.tier !== 'unavailable' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-8 px-3 text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          requestHospital(selectedCase.id, hospital.id);
                        }}
                      >
                        Request acceptance
                      </Button>
                    )}

                  {selectedCase && selectedCase.pendingHospitalId === hospital.id && (
                    <span className="text-[11px] font-medium text-warning-fg">
                      Awaiting hospital action
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Deterministic AI Coordination Assist */}
      {selectedCase && (
        <div className="mt-5">
          <AiAssistPanel activeCase={selectedCase} />
        </div>
      )}

      {/* Create Synthetic Case Dialog */}
      <Dialog open={newCaseOpen} onOpenChange={setNewCaseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create synthetic case</DialogTitle>
            <DialogDescription>
              Creates a fictional case in this browser. Requests start as awaiting response until a
              receiving hospital accepts.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateCase} className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-age" className="block text-xs font-medium text-ink mb-1.5">
                  Synthetic age
                </label>
                <input
                  id="new-age"
                  type="number"
                  min="1"
                  max="110"
                  value={newAge}
                  onChange={(e) => setNewAge(e.target.value)}
                  className="w-full h-11 rounded-xl border border-border bg-canvas px-3 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="new-pathway" className="block text-xs font-medium text-ink mb-1.5">
                  Pathway tag
                </label>
                <select
                  id="new-pathway"
                  value={newPathway}
                  onChange={(e) => setNewPathway(e.target.value as PathwayTag)}
                  className="w-full h-11 rounded-xl border border-border bg-canvas px-3 text-sm text-ink"
                >
                  <option value="trauma">Trauma</option>
                  <option value="cardiac">Cardiac</option>
                  <option value="obstetric">Obstetric</option>
                  <option value="general">General</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="new-complaint" className="block text-xs font-medium text-ink mb-1.5">
                Crew-reported summary
              </label>
              <input
                id="new-complaint"
                type="text"
                value={newComplaint}
                onChange={(e) => setNewComplaint(e.target.value)}
                className="w-full h-11 rounded-xl border border-border bg-canvas px-3 text-sm text-ink"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-hospital" className="block text-xs font-medium text-ink mb-1.5">
                  Request hospital
                </label>
                <select
                  id="new-hospital"
                  value={newHospitalId}
                  onChange={(e) => setNewHospitalId(e.target.value)}
                  className="w-full h-11 rounded-xl border border-border bg-canvas px-3 text-sm text-ink"
                >
                  {dataset.hospitals.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.shortName} ({h.baseEtaMinutes} min)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="new-amb" className="block text-xs font-medium text-ink mb-1.5">
                  Demo ambulance
                </label>
                <select
                  id="new-amb"
                  value={newAmbulanceId}
                  onChange={(e) => setNewAmbulanceId(e.target.value)}
                  className="w-full h-11 rounded-xl border border-border bg-canvas px-3 text-sm text-ink"
                >
                  {dataset.ambulances.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setNewCaseOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Send pre-alert request</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
