import { create } from 'zustand';
import {
  CHANNEL_NAME,
  createSeedDataset,
  isValidDataset,
  SESSION_KEY,
  STORAGE_KEY,
} from '@/data/seed';
import { makeId } from '@/lib/utils';
import {
  CaseEvent,
  CaseRecord,
  DemoDataset,
  MockSession,
  PathwayTag,
  ReadinessResourceKey,
  ROLE_META,
  Role,
} from '@/types/domain';

interface SyncEnvelope {
  sourceTabId: string;
  revision: number;
  dataset: DemoDataset;
}

const TAB_ID = makeId('tab');

let storageAvailable = true;
let sessionStorageAvailable = true;
let channel: BroadcastChannel | null = null;

function readInitialDataset(): DemoDataset {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDataset();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (isValidDataset(parsed)) {
      return parsed;
    }
    const seed = createSeedDataset();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  } catch {
    storageAvailable = false;
    return createSeedDataset();
  }
}

function writeDataset(dataset: DemoDataset): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
  } catch {
    storageAvailable = false;
  }
  try {
    if (!channel && typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME);
    }
    const envelope: SyncEnvelope = {
      sourceTabId: TAB_ID,
      revision: dataset.revision,
      dataset,
    };
    channel?.postMessage(envelope);
  } catch {
    // Graceful fallback: ignore BroadcastChannel errors in restricted browsers.
  }
}

function readInitialSession(): MockSession | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MockSession>;
    if (!parsed.role || !ROLE_META[parsed.role]) return null;
    return {
      role: parsed.role,
      displayName: parsed.displayName || ROLE_META[parsed.role].guestName,
      isGuest: Boolean(parsed.isGuest),
      hospitalId: parsed.hospitalId || 'H001',
      ambulanceId: parsed.ambulanceId || 'AMB-DEMO-01',
      familyCaseId: parsed.familyCaseId || 'GH-0427',
      enteredAt: parsed.enteredAt || new Date().toISOString(),
    };
  } catch {
    sessionStorageAvailable = false;
    return null;
  }
}

function writeSession(session: MockSession | null): void {
  try {
    if (session) {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    sessionStorageAvailable = false;
  }
}

function appendEvent(
  dataset: DemoDataset,
  event: Omit<CaseEvent, 'id' | 'createdAt'>
): CaseEvent[] {
  const newEvent: CaseEvent = {
    ...event,
    id: makeId('evt'),
    createdAt: new Date().toISOString(),
  };
  return [newEvent, ...dataset.events].slice(0, 80);
}

interface NewCaseInput {
  age: number | null;
  complaint: string;
  pathway: PathwayTag;
  requestedResources: string[];
  hospitalId: string;
  ambulanceId: string;
}

interface DemoStoreState {
  dataset: DemoDataset;
  session: MockSession | null;
  storageFallback: boolean;
  notice: string | null;
  clearNotice: () => void;

  // Session actions (per tab via sessionStorage)
  enterSession: (role: Role, displayName?: string, isGuest?: boolean) => MockSession;
  ensureGuestSession: (role: Role) => MockSession;
  switchRole: (role: Role) => MockSession;
  logoutSession: () => void;

  // Navigation / selection
  selectCase: (caseId: string) => void;

  // Case lifecycle
  createCase: (input: NewCaseInput) => string;
  requestHospital: (caseId: string, hospitalId: string) => void;
  acceptCase: (caseId: string, hospitalId?: string) => void;
  declineCase: (caseId: string, reason: string) => void;
  markPreparationStarted: (caseId: string) => void;
  updateCaseNote: (caseId: string, note: string) => void;
  markArrived: (caseId: string) => void;
  markHandedOver: (caseId: string) => void;

  // Hospital readiness
  toggleHospitalResource: (hospitalId: string, key: ReadinessResourceKey) => void;
  verifyHospitalFreshness: (hospitalId: string) => void;

  // Journey playback
  toggleJourneyPlayback: (caseId: string) => void;
  advanceJourneyTick: () => void;

  // Scenario controls
  triggerRoadClosure: () => void;
  triggerCapacityChange: () => void;
  requestAlternativeHospital: (caseId?: string, hospitalId?: string) => void;
  acceptAlternativeHospital: (caseId?: string, hospitalId?: string) => void;
  toggleOfflineSimulation: () => void;

  // Guided tour
  startGuidedDemo: () => void;
  setGuidedTourStep: (step: number) => void;
  closeGuidedDemo: () => void;

  // Reset
  resetDemo: () => void;

  // Internal sync
  applyExternalDataset: (dataset: DemoDataset) => void;
}

export const useDemoStore = create<DemoStoreState>((set, get) => {
  const initialDataset = readInitialDataset();
  const initialSession = readInitialSession();

  const commit = (updater: (ds: DemoDataset) => DemoDataset, notice?: string | null) => {
    set((state) => {
      const next = updater(state.dataset);
      const stamped: DemoDataset = {
        ...next,
        revision: state.dataset.revision + 1,
      };
      writeDataset(stamped);
      return {
        dataset: stamped,
        storageFallback: !storageAvailable || !sessionStorageAvailable,
        notice: notice === undefined ? state.notice : notice,
      };
    });
  };

  return {
    dataset: initialDataset,
    session: initialSession,
    storageFallback: !storageAvailable || !sessionStorageAvailable,
    notice: null,

    clearNotice: () => set({ notice: null }),

    enterSession: (role, displayName, isGuest = false) => {
      const cleanName = displayName?.trim() || ROLE_META[role].guestName;
      const session: MockSession = {
        role,
        displayName: cleanName,
        isGuest,
        hospitalId: 'H001',
        ambulanceId: 'AMB-DEMO-01',
        familyCaseId: get().dataset.selectedCaseId || 'GH-0427',
        enteredAt: new Date().toISOString(),
      };
      writeSession(session);
      set({ session, storageFallback: !storageAvailable || !sessionStorageAvailable });
      return session;
    },

    ensureGuestSession: (role) => {
      const existing = get().session;
      if (existing) return existing;
      return get().enterSession(role, ROLE_META[role].guestName, true);
    },

    switchRole: (role) => {
      const current = get().session;
      const session: MockSession = {
        role,
        displayName: current?.isGuest ? ROLE_META[role].guestName : current?.displayName || ROLE_META[role].guestName,
        isGuest: current?.isGuest ?? true,
        hospitalId: current?.hospitalId || 'H001',
        ambulanceId: current?.ambulanceId || 'AMB-DEMO-01',
        familyCaseId: get().dataset.selectedCaseId || 'GH-0427',
        enteredAt: current?.enteredAt || new Date().toISOString(),
      };
      writeSession(session);
      set({ session });
      return session;
    },

    logoutSession: () => {
      writeSession(null);
      set({ session: null });
    },

    selectCase: (caseId) => {
      commit((ds) => ({ ...ds, selectedCaseId: caseId }));
    },

    createCase: (input) => {
      const existingIds = new Set(get().dataset.cases.map((c) => c.id));
      let nextNum = 431;
      while (existingIds.has(`GH-0${nextNum}`)) nextNum += 1;
      const caseId = `GH-0${nextNum}`;
      const hospital = get().dataset.hospitals.find((h) => h.id === input.hospitalId);
      const nowIso = new Date().toISOString();

      commit(
        (ds) => {
          const newCase: CaseRecord = {
            id: caseId,
            patientLabel: 'Unnamed synthetic adult',
            age: input.age,
            complaint: input.complaint.trim() || `${input.pathway} · Crew-reported`,
            pathway: input.pathway,
            requestedResources:
              input.requestedResources.length > 0 ? input.requestedResources : ['Receiving bay'],
            ambulanceId: input.ambulanceId,
            assignedHospitalId: input.hospitalId,
            pendingHospitalId: input.hospitalId,
            status: 'pending',
            etaMinutes: hospital?.baseEtaMinutes ?? 16,
            routeVariant: 'primary',
            journeyProgress: 0.08,
            journeyRunning: false,
            preparationStarted: false,
            crewNote: 'Synthetic demo case created in browser session.',
            createdAt: nowIso,
            updatedAt: nowIso,
            acceptedAt: null,
            arrivedAt: null,
            handedOverAt: null,
            declineReason: null,
            isCompleted: false,
          };

          const offlineBump = ds.scenario.offlineSimulated ? 1 : 0;

          return {
            ...ds,
            selectedCaseId: caseId,
            cases: [newCase, ...ds.cases],
            scenario: {
              ...ds.scenario,
              queuedUpdates: ds.scenario.queuedUpdates + offlineBump,
            },
            events: appendEvent(ds, {
              caseId,
              actorRole: 'dispatcher',
              actorLabel: get().session?.displayName || 'Dispatcher (Demo)',
              title: `Synthetic case ${caseId} created`,
              detail: `Request sent to ${hospital?.name ?? input.hospitalId}. Awaiting hospital confirmation.`,
              kind: 'pending',
            }),
          };
        },
        `Request sent for ${caseId} · Awaiting response`
      );

      return caseId;
    },

    requestHospital: (caseId, hospitalId) => {
      const targetHospital = get().dataset.hospitals.find((h) => h.id === hospitalId);
      if (!targetHospital) return;
      const nowIso = new Date().toISOString();

      commit(
        (ds) => {
          const isOffline = ds.scenario.offlineSimulated;
          return {
            ...ds,
            cases: ds.cases.map((c) =>
              c.id === caseId
                ? {
                    ...c,
                    pendingHospitalId: hospitalId,
                    status: c.status === 'needs_review' ? 'needs_review' : 'pending',
                    updatedAt: nowIso,
                    declineReason: null,
                  }
                : c
            ),
            scenario: {
              ...ds.scenario,
              queuedUpdates: isOffline ? ds.scenario.queuedUpdates + 1 : ds.scenario.queuedUpdates,
              lastActionNote: `Pre-alert sent to ${targetHospital.name} (awaiting acceptance).`,
            },
            events: appendEvent(ds, {
              caseId,
              actorRole: get().session?.role || 'dispatcher',
              actorLabel: get().session?.displayName || 'Dispatcher (Demo)',
              title: `Requested ${targetHospital.shortName}`,
              detail: isOffline
                ? `Queued offline for ${caseId}. Not yet accepted.`
                : `Awaiting confirmation from ${targetHospital.name}.`,
              kind: isOffline ? 'offline' : 'pending',
            }),
          };
        },
        `Awaiting confirmation from ${targetHospital.name}`
      );
    },

    acceptCase: (caseId, hospitalIdOverride) => {
      const dsNow = get().dataset;
      const targetCase = dsNow.cases.find((c) => c.id === caseId);
      if (!targetCase) return;
      if (dsNow.scenario.offlineSimulated) {
        commit(
          (ds) => ({
            ...ds,
            scenario: {
              ...ds.scenario,
              queuedUpdates: ds.scenario.queuedUpdates + 1,
            },
            events: appendEvent(ds, {
              caseId,
              actorRole: 'hospital',
              actorLabel: 'Simulated offline mode',
              title: 'Acceptance queued offline',
              detail: 'Restore connectivity to confirm fresh acceptance in this demo.',
              kind: 'offline',
            }),
          }),
          'Offline simulated: restore connectivity to confirm fresh acceptance.'
        );
        return;
      }

      const nextHospitalId =
        hospitalIdOverride || targetCase.pendingHospitalId || targetCase.assignedHospitalId;
      const hospital = dsNow.hospitals.find((h) => h.id === nextHospitalId);
      const nowIso = new Date().toISOString();

      commit(
        (ds) => ({
          ...ds,
          selectedCaseId: caseId,
          cases: ds.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  assignedHospitalId: nextHospitalId,
                  pendingHospitalId: null,
                  status: c.journeyRunning ? 'en_route' : 'accepted',
                  etaMinutes: hospital?.baseEtaMinutes ?? c.etaMinutes,
                  routeVariant:
                    ds.scenario.roadClosureActive && nextHospitalId === 'H001'
                      ? 'alternate'
                      : 'primary',
                  acceptedAt: nowIso,
                  updatedAt: nowIso,
                  declineReason: null,
                }
              : c
          ),
          scenario: {
            ...ds.scenario,
            capacityChanged: nextHospitalId !== 'H001' ? false : ds.scenario.capacityChanged,
            lastActionNote: `${hospital?.name ?? 'Hospital'} accepted ${caseId}.`,
          },
          events: appendEvent(ds, {
            caseId,
            actorRole: 'hospital',
            actorLabel: hospital?.name ?? 'Receiving Hospital (Demo)',
            title: `Hospital accepted ${caseId}`,
            detail: `${hospital?.name ?? nextHospitalId} confirmed receiving readiness for this demo case.`,
            kind: 'accepted',
          }),
        }),
        `${hospital?.name ?? 'Hospital'} accepted ${caseId}`
      );
    },

    declineCase: (caseId, reason) => {
      const targetCase = get().dataset.cases.find((c) => c.id === caseId);
      if (!targetCase) return;
      const hospital = get().dataset.hospitals.find(
        (h) => h.id === (targetCase.pendingHospitalId || targetCase.assignedHospitalId)
      );
      const nowIso = new Date().toISOString();

      commit(
        (ds) => ({
          ...ds,
          cases: ds.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  pendingHospitalId: null,
                  status: 'declined',
                  declineReason: reason,
                  updatedAt: nowIso,
                  journeyRunning: false,
                }
              : c
          ),
          events: appendEvent(ds, {
            caseId,
            actorRole: 'hospital',
            actorLabel: hospital?.name ?? 'Receiving Hospital (Demo)',
            title: `Case declined by ${hospital?.shortName ?? 'hospital'}`,
            detail: `Demo reason: ${reason}`,
            kind: 'warning',
          }),
        }),
        `${hospital?.shortName ?? 'Hospital'} declined ${caseId}`
      );
    },

    markPreparationStarted: (caseId) => {
      const nowIso = new Date().toISOString();
      commit(
        (ds) => ({
          ...ds,
          cases: ds.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  preparationStarted: true,
                  status: c.status === 'accepted' ? 'preparation' : c.status,
                  updatedAt: nowIso,
                }
              : c
          ),
          events: appendEvent(ds, {
            caseId,
            actorRole: 'hospital',
            actorLabel: get().session?.displayName || 'Receiving Hospital (Demo)',
            title: 'Preparation started',
            detail: 'Simulated receiving bay and team notified ahead of arrival.',
            kind: 'accepted',
          }),
        }),
        `Preparation started for ${caseId}`
      );
    },

    updateCaseNote: (caseId, note) => {
      const clean = note.trim();
      if (!clean) return;
      const nowIso = new Date().toISOString();
      commit(
        (ds) => ({
          ...ds,
          cases: ds.cases.map((c) =>
            c.id === caseId ? { ...c, crewNote: clean, updatedAt: nowIso } : c
          ),
          scenario: {
            ...ds.scenario,
            queuedUpdates: ds.scenario.offlineSimulated
              ? ds.scenario.queuedUpdates + 1
              : ds.scenario.queuedUpdates,
          },
          events: appendEvent(ds, {
            caseId,
            actorRole: get().session?.role || 'ambulance',
            actorLabel: get().session?.displayName || 'AMB-DEMO-01 Crew',
            title: 'Crew case update added',
            detail: clean,
            kind: ds.scenario.offlineSimulated ? 'offline' : 'info',
          }),
        }),
        dsQueuedNotice(get().dataset.scenario.offlineSimulated, `Update saved for ${caseId}`)
      );
    },

    markArrived: (caseId) => {
      const nowIso = new Date().toISOString();
      commit(
        (ds) => ({
          ...ds,
          cases: ds.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  status: 'arrived',
                  etaMinutes: 0,
                  journeyProgress: 1,
                  journeyRunning: false,
                  arrivedAt: nowIso,
                  updatedAt: nowIso,
                }
              : c
          ),
          ambulances: ds.ambulances.map((a) =>
            a.currentCaseId === caseId ? { ...a, status: 'at_hospital' } : a
          ),
          events: appendEvent(ds, {
            caseId,
            actorRole: 'ambulance',
            actorLabel: get().session?.displayName || 'AMB-DEMO-01 Crew',
            title: 'Ambulance arrived',
            detail: 'Marked arrived at receiving hospital. Handover is still pending.',
            kind: 'accepted',
          }),
        }),
        `${caseId} marked arrived · Handover pending`
      );
    },

    markHandedOver: (caseId) => {
      const nowIso = new Date().toISOString();
      commit(
        (ds) => ({
          ...ds,
          cases: ds.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  status: 'handed_over',
                  etaMinutes: 0,
                  journeyProgress: 1,
                  journeyRunning: false,
                  handedOverAt: nowIso,
                  updatedAt: nowIso,
                  isCompleted: true,
                }
              : c
          ),
          ambulances: ds.ambulances.map((a) =>
            a.currentCaseId === caseId ? { ...a, status: 'standby', currentCaseId: null } : a
          ),
          events: appendEvent(ds, {
            caseId,
            actorRole: 'hospital',
            actorLabel: get().session?.displayName || 'Receiving Hospital (Demo)',
            title: 'Hospital handover completed',
            detail: 'Synthetic handover recorded. Case moved outside active counts.',
            kind: 'handover',
          }),
        }),
        `Handover completed for ${caseId}`
      );
    },

    toggleHospitalResource: (hospitalId, key) => {
      const labelMap: Record<ReadinessResourceKey, string> = {
        receivingBay: 'Receiving bay',
        traumaTeam: 'Trauma team',
        imaging: 'Imaging',
      };
      const nowIso = new Date().toISOString();

      commit((ds) => {
        const hospital = ds.hospitals.find((h) => h.id === hospitalId);
        if (!hospital) return ds;
        const nextVal = !hospital.resources[key];

        const nextHospitals = ds.hospitals.map((h) => {
          if (h.id !== hospitalId) return h;
          const updatedResources = { ...h.resources, [key]: nextVal };
          return {
            ...h,
            resources: updatedResources,
            observedAt: nowIso,
            isStale: false,
            summaryCondition: nextVal
              ? `${labelMap[key]} marked ready (demo)`
              : `${labelMap[key]} marked unavailable (demo)`,
          };
        });

        // If an accepted/en-route case loses a required resource, set Needs review without silently rerouting.
        let flaggedCaseId: string | null = null;
        const nextCases = ds.cases.map((c) => {
          if (
            c.assignedHospitalId === hospitalId &&
            !c.isCompleted &&
            !nextVal &&
            (key === 'receivingBay' || (c.pathway === 'trauma' && key === 'traumaTeam')) &&
            (c.status === 'accepted' || c.status === 'en_route' || c.status === 'preparation')
          ) {
            flaggedCaseId = c.id;
            return {
              ...c,
              status: 'needs_review' as const,
              updatedAt: nowIso,
              journeyRunning: false,
            };
          }
          return c;
        });

        return {
          ...ds,
          hospitals: nextHospitals,
          cases: nextCases,
          scenario: {
            ...ds.scenario,
            capacityChanged: flaggedCaseId ? true : ds.scenario.capacityChanged,
          },
          events: appendEvent(ds, {
            caseId: flaggedCaseId || ds.selectedCaseId,
            actorRole: 'hospital',
            actorLabel: hospital.name,
            title: `${labelMap[key]} ${nextVal ? 'ready' : 'unavailable'}`,
            detail: flaggedCaseId
              ? `${flaggedCaseId} moved to Needs review. Destination is not silently rerouted.`
              : `Readiness tag updated locally at ${hospital.shortName}.`,
            kind: flaggedCaseId ? 'warning' : 'info',
          }),
        };
      });
    },

    verifyHospitalFreshness: (hospitalId) => {
      const nowIso = new Date().toISOString();
      commit(
        (ds) => {
          const hospital = ds.hospitals.find((h) => h.id === hospitalId);
          if (!hospital) return ds;
          return {
            ...ds,
            hospitals: ds.hospitals.map((h) =>
              h.id === hospitalId
                ? {
                    ...h,
                    observedAt: nowIso,
                    isStale: false,
                    summaryCondition: 'Readiness freshly verified in demo',
                  }
                : h
            ),
            events: appendEvent(ds, {
              caseId: ds.selectedCaseId,
              actorRole: get().session?.role || 'dispatcher',
              actorLabel: get().session?.displayName || 'Dispatcher (Demo)',
              title: `${hospital.shortName} readiness verified`,
              detail: 'Simulated readiness observation refreshed manually.',
              kind: 'accepted',
            }),
          };
        },
        'Readiness observation verified (demo)'
      );
    },

    toggleJourneyPlayback: (caseId) => {
      commit((ds) => {
        const target = ds.cases.find((c) => c.id === caseId);
        if (!target || target.status === 'arrived' || target.status === 'handed_over') return ds;
        const nextRunning = !target.journeyRunning;
        return {
          ...ds,
          cases: ds.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  journeyRunning: nextRunning,
                  status:
                    nextRunning && (c.status === 'accepted' || c.status === 'preparation')
                      ? 'en_route'
                      : c.status,
                  updatedAt: new Date().toISOString(),
                }
              : c
          ),
          events: appendEvent(ds, {
            caseId,
            actorRole: get().session?.role || 'ambulance',
            actorLabel: get().session?.displayName || 'Demo simulation',
            title: nextRunning ? 'Simulated journey started' : 'Simulated journey paused',
            detail: nextRunning
              ? 'Ambulance marker advancing along illustrative Mumbai route.'
              : 'Simulation paused. Position retained.',
            kind: 'route',
          }),
        };
      });
    },

    advanceJourneyTick: () => {
      const runningCase = get().dataset.cases.find((c) => c.journeyRunning && !c.isCompleted);
      if (!runningCase) return;

      const baseTotalEta =
        runningCase.routeVariant === 'alternate'
          ? 20
          : get().dataset.hospitals.find((h) => h.id === runningCase.assignedHospitalId)
              ?.baseEtaMinutes ?? 14;

      const nextProgress = Math.min(1, runningCase.journeyProgress + 0.035);
      const reachedEnd = nextProgress >= 1;
      const nextEta = reachedEnd ? 0 : Math.max(1, Math.round(baseTotalEta * (1 - nextProgress)));

      set((state) => {
        const nowIso = new Date().toISOString();
        const next: DemoDataset = {
          ...state.dataset,
          revision: state.dataset.revision + 1,
          cases: state.dataset.cases.map((c) =>
            c.id === runningCase.id
              ? {
                  ...c,
                  journeyProgress: nextProgress,
                  journeyRunning: !reachedEnd,
                  etaMinutes: nextEta,
                  status: reachedEnd ? 'arrived' : c.status,
                  arrivedAt: reachedEnd ? nowIso : c.arrivedAt,
                  updatedAt: nowIso,
                }
              : c
          ),
          events: reachedEnd
            ? appendEvent(state.dataset, {
                caseId: runningCase.id,
                actorRole: 'ambulance',
                actorLabel: 'Simulated journey',
                title: 'Ambulance arrived',
                detail: 'Simulated route reached destination. Hospital handover pending.',
                kind: 'accepted',
              })
            : state.dataset.events,
        };
        writeDataset(next);
        return { dataset: next };
      });
    },

    triggerRoadClosure: () => {
      const nowIso = new Date().toISOString();
      commit(
        (ds) => {
          const nextActive = !ds.scenario.roadClosureActive;
          return {
            ...ds,
            cases: ds.cases.map((c) =>
              c.id === 'GH-0427' && !c.isCompleted
                ? {
                    ...c,
                    routeVariant: nextActive ? 'alternate' : 'primary',
                    etaMinutes: nextActive ? 20 : 14,
                    updatedAt: nowIso,
                  }
                : c
            ),
            scenario: {
              ...ds.scenario,
              roadClosureActive: nextActive,
              lastActionNote: nextActive
                ? 'Road closure simulated: GH-0427 switched to alternate route (ETA 14 → 20 min).'
                : 'Primary simulated route restored (ETA 14 min).',
            },
            events: appendEvent(ds, {
              caseId: 'GH-0427',
              actorRole: 'system',
              actorLabel: 'Scenario simulation',
              title: nextActive
                ? 'Road closure · Alternate route active'
                : 'Primary route restored',
              detail: nextActive
                ? 'Predefined coastal segment marked unavailable. GH-0427 sample ETA updated from 14 to 20 min.'
                : 'Illustrative primary corridor reopened. GH-0427 sample ETA returned to 14 min.',
              kind: nextActive ? 'warning' : 'route',
            }),
          };
        },
        get().dataset.scenario.roadClosureActive
          ? 'Primary route restored · ETA 14 min'
          : 'Road closure simulated · ETA 14 → 20 min'
      );
    },

    triggerCapacityChange: () => {
      const nowIso = new Date().toISOString();
      commit(
        (ds) => ({
          ...ds,
          hospitals: ds.hospitals.map((h) =>
            h.id === 'H001'
              ? {
                  ...h,
                  resources: { ...h.resources, receivingBay: false },
                  observedAt: nowIso,
                  isStale: false,
                  summaryCondition: 'Receiving bay unavailable (capacity change)',
                }
              : h
          ),
          cases: ds.cases.map((c) =>
            c.id === 'GH-0427' && !c.isCompleted
              ? {
                  ...c,
                  status: 'needs_review',
                  journeyRunning: false,
                  updatedAt: nowIso,
                }
              : c
          ),
          scenario: {
            ...ds.scenario,
            capacityChanged: true,
            lastActionNote:
              'Harbour Demo receiving bay withdrawn. GH-0427 marked Needs review across all views.',
          },
          events: appendEvent(ds, {
            caseId: 'GH-0427',
            actorRole: 'hospital',
            actorLabel: 'Harbour Demo Hospital',
            title: 'Capacity change · Needs review',
            detail:
              'Receiving bay withdrawn in simulation. GH-0427 is NOT silently rerouted—review alternative.',
            kind: 'warning',
          }),
        }),
        'Capacity change: GH-0427 marked Needs review'
      );
    },

    requestAlternativeHospital: (caseId = 'GH-0427', hospitalId = 'H004') => {
      get().requestHospital(caseId, hospitalId);
    },

    acceptAlternativeHospital: (caseId = 'GH-0427', hospitalId = 'H004') => {
      get().acceptCase(caseId, hospitalId);
    },

    toggleOfflineSimulation: () => {
      commit((ds) => {
        const nextOffline = !ds.scenario.offlineSimulated;
        const clearedCount = ds.scenario.queuedUpdates;
        return {
          ...ds,
          scenario: {
            ...ds.scenario,
            offlineSimulated: nextOffline,
            queuedUpdates: nextOffline ? ds.scenario.queuedUpdates : 0,
            lastActionNote: nextOffline
              ? 'Offline mode simulated. Last-known state displayed.'
              : `Connectivity restored${clearedCount > 0 ? ` (${clearedCount} queued update${clearedCount === 1 ? '' : 's'} synced locally)` : ''}.`,
          },
          events: appendEvent(ds, {
            caseId: ds.selectedCaseId,
            actorRole: 'system',
            actorLabel: 'Scenario simulation',
            title: nextOffline ? 'Offline mode simulated' : 'Connectivity restored',
            detail: nextOffline
              ? 'Showing last-known local state. Fresh hospital acceptance is paused.'
              : `Local demo queue resolved (${clearedCount} pending item${clearedCount === 1 ? '' : 's'}).`,
            kind: nextOffline ? 'offline' : 'accepted',
          }),
        };
      });
    },

    startGuidedDemo: () => {
      const nowIso = new Date().toISOString();
      commit((ds) => {
        const hasGuidedCase = ds.cases.some((c) => c.id === 'GH-0430');
        const guidedCase: CaseRecord = {
          id: 'GH-0430',
          patientLabel: 'Unnamed synthetic adult',
          age: 36,
          complaint: 'Major trauma · Guided demo case',
          pathway: 'trauma',
          requestedResources: ['Receiving bay', 'Trauma team', 'Imaging'],
          ambulanceId: 'AMB-DEMO-02',
          assignedHospitalId: 'H004',
          pendingHospitalId: 'H004',
          status: 'pending',
          etaMinutes: 22,
          routeVariant: 'primary',
          journeyProgress: 0.12,
          journeyRunning: false,
          preparationStarted: false,
          crewNote: 'Fresh pending case created for the guided walkthrough.',
          createdAt: nowIso,
          updatedAt: nowIso,
          acceptedAt: null,
          arrivedAt: null,
          handedOverAt: null,
          declineReason: null,
          isCompleted: false,
          isGuidedCase: true,
        };

        return {
          ...ds,
          selectedCaseId: 'GH-0430',
          cases: hasGuidedCase ? ds.cases : [guidedCase, ...ds.cases],
          scenario: {
            ...ds.scenario,
            guidedTourOpen: true,
            guidedTourStep: 0,
            lastActionNote: 'Guided walkthrough started with pending case GH-0430.',
          },
          events: hasGuidedCase
            ? ds.events
            : appendEvent(ds, {
                caseId: 'GH-0430',
                actorRole: 'system',
                actorLabel: 'Guided walkthrough',
                title: 'Guided demo case GH-0430 opened',
                detail: 'Pending request sent to Eastbank Demo Hospital so you can try acceptance.',
                kind: 'pending',
              }),
        };
      });
    },

    setGuidedTourStep: (step) => {
      commit((ds) => ({
        ...ds,
        scenario: {
          ...ds.scenario,
          guidedTourStep: Math.max(0, step),
        },
      }));
    },

    closeGuidedDemo: () => {
      commit((ds) => ({
        ...ds,
        scenario: {
          ...ds.scenario,
          guidedTourOpen: false,
        },
      }));
    },

    resetDemo: () => {
      const fresh = createSeedDataset();
      writeDataset(fresh);
      set({
        dataset: fresh,
        notice: 'Demo dataset reset to clean seed state.',
      });
    },

    applyExternalDataset: (incoming) => {
      if (!isValidDataset(incoming)) return;
      const current = get().dataset;
      if (incoming.revision <= current.revision) return;
      set({ dataset: incoming });
    },
  };
});

function dsQueuedNotice(offline: boolean, fallback: string): string {
  return offline ? 'Offline simulated · Update queued locally' : fallback;
}

// Subscribe once to same-origin cross-tab synchronization.
if (typeof window !== 'undefined') {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const listenerChannel = new BroadcastChannel(CHANNEL_NAME);
      listenerChannel.addEventListener('message', (event: MessageEvent<SyncEnvelope>) => {
        const msg = event.data;
        if (!msg || msg.sourceTabId === TAB_ID) return;
        useDemoStore.getState().applyExternalDataset(msg.dataset);
      });
    }
  } catch {
    // Ignore when unavailable.
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      const parsed: unknown = JSON.parse(event.newValue);
      if (isValidDataset(parsed)) {
        useDemoStore.getState().applyExternalDataset(parsed);
      }
    } catch {
      // Ignore invalid payloads.
    }
  });
}
