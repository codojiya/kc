export type Role = 'dispatcher' | 'hospital' | 'ambulance' | 'family';

export type CaseStatus =
  | 'sent'
  | 'pending'
  | 'accepted'
  | 'preparation'
  | 'en_route'
  | 'needs_review'
  | 'arrived'
  | 'handed_over'
  | 'declined';

export type PathwayTag = 'trauma' | 'cardiac' | 'obstetric' | 'general';

export type ReadinessResourceKey = 'receivingBay' | 'traumaTeam' | 'imaging';

export interface ReadinessResources {
  receivingBay: boolean;
  traumaTeam: boolean;
  imaging: boolean;
}

export interface Hospital {
  id: string;
  name: string;
  shortName: string;
  zone: string;
  baseEtaMinutes: number;
  distanceKm: number;
  capabilities: PathwayTag[];
  resources: ReadinessResources;
  summaryCondition: string;
  observedAt: string;
  isStale: boolean;
  isFictional: true;
  mapX: number;
  mapY: number;
  contactLabel: string;
}

export interface Ambulance {
  id: string;
  label: string;
  crewName: string;
  status: 'en_route' | 'standby' | 'at_hospital';
  currentCaseId: string | null;
}

export interface CaseEvent {
  id: string;
  caseId: string;
  actorRole: Role | 'system';
  actorLabel: string;
  title: string;
  detail: string;
  createdAt: string;
  kind: 'info' | 'accepted' | 'warning' | 'route' | 'handover' | 'pending' | 'offline';
}

export interface CaseRecord {
  id: string;
  patientLabel: string;
  age: number | null;
  complaint: string;
  pathway: PathwayTag;
  requestedResources: string[];
  ambulanceId: string;
  assignedHospitalId: string;
  pendingHospitalId: string | null;
  status: CaseStatus;
  etaMinutes: number;
  routeVariant: 'primary' | 'alternate';
  journeyProgress: number; // 0..1
  journeyRunning: boolean;
  preparationStarted: boolean;
  crewNote: string;
  createdAt: string;
  updatedAt: string;
  acceptedAt: string | null;
  arrivedAt: string | null;
  handedOverAt: string | null;
  declineReason: string | null;
  isCompleted: boolean;
  isGuidedCase?: boolean;
}

export interface MockSession {
  role: Role;
  displayName: string;
  isGuest: boolean;
  hospitalId: string;
  ambulanceId: string;
  familyCaseId: string;
  enteredAt: string;
}

export interface ScenarioState {
  roadClosureActive: boolean;
  capacityChanged: boolean;
  offlineSimulated: boolean;
  queuedUpdates: number;
  guidedTourOpen: boolean;
  guidedTourStep: number;
  lastActionNote: string | null;
}

export interface DemoDataset {
  schemaVersion: 1;
  revision: number;
  seededAt: string;
  selectedCaseId: string;
  hospitals: Hospital[];
  ambulances: Ambulance[];
  cases: CaseRecord[];
  events: CaseEvent[];
  scenario: ScenarioState;
}

export const ROLE_META: Record<
  Role,
  { label: string; shortLabel: string; guestName: string; defaultRoute: string; description: string }
> = {
  dispatcher: {
    label: 'Dispatcher',
    shortLabel: 'Dispatch',
    guestName: 'Mumbai Operations (Demo)',
    defaultRoute: '/demo/dispatch',
    description: 'Coordinate active cases, compare hospital readiness and manage alerts.',
  },
  hospital: {
    label: 'Hospital',
    shortLabel: 'Hospital',
    guestName: 'Harbour Demo Desk',
    defaultRoute: '/demo/hospital',
    description: 'Review incoming pre-alerts, accept cases and update readiness tags.',
  },
  ambulance: {
    label: 'Ambulance crew',
    shortLabel: 'Crew',
    guestName: 'AMB-DEMO-01 Crew',
    defaultRoute: '/demo/ambulance',
    description: 'Follow the simulated route, update case notes and mark arrival.',
  },
  family: {
    label: 'Family',
    shortLabel: 'Family',
    guestName: 'Guest Family View',
    defaultRoute: '/demo/family/GH-0427',
    description: 'See destination confirmation and ETA without clinical details.',
  },
};
