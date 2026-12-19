import type { CaseRecord, Hospital } from '@/types/domain';

export interface ReadinessFeatureVector {
  hospitalId: string;
  pathwayMatch: number; // 0 or 1
  receivingBayReady: number; // 0 or 1
  traumaTeamReady: number; // 0 or 1
  imagingReady: number; // 0 or 1
  freshnessScore: number; // 0..1 decayed over observation age
  etaScore: number; // 0..1 normalized inverse travel time
  observationAgeMinutes: number;
  effectiveEtaMinutes: number;
}

export function computeObservationAgeMinutes(observedAtIso: string, nowMs: number = Date.now()): number {
  const diff = Math.max(0, nowMs - new Date(observedAtIso).getTime());
  return Math.round(diff / 60_000);
}

/**
 * Exponential freshness decay: half-life ~30 minutes.
 * Observations older than 30 min decay smoothly below 0.5 and trigger verification flags.
 */
export function decayFreshness(ageMinutes: number, isStaleFlag: boolean): number {
  if (isStaleFlag && ageMinutes < 30) return 0.32;
  const lambda = Math.LN2 / 30;
  return Number(Math.exp(-lambda * ageMinutes).toFixed(4));
}

export function extractReadinessFeatures(
  hospital: Hospital,
  activeCase: CaseRecord,
  roadClosureActive: boolean,
  nowMs: number = Date.now()
): ReadinessFeatureVector {
  const ageMin = computeObservationAgeMinutes(hospital.observedAt, nowMs);
  const effectiveEta =
    roadClosureActive &&
    hospital.id === activeCase.assignedHospitalId &&
    activeCase.routeVariant === 'alternate'
      ? activeCase.etaMinutes
      : hospital.baseEtaMinutes;

  const pathwayMatch = hospital.capabilities.includes(activeCase.pathway) ? 1 : 0;
  const receivingBayReady = hospital.resources.receivingBay ? 1 : 0;
  const traumaTeamReady =
    activeCase.pathway === 'trauma' ? (hospital.resources.traumaTeam ? 1 : 0) : 1;
  const imagingReady =
    activeCase.pathway === 'trauma' ? (hospital.resources.imaging ? 1 : 0) : 1;

  const freshnessScore = decayFreshness(ageMin, hospital.isStale);
  const etaScore = Number(Math.max(0, Math.min(1, 1 - (effectiveEta - 6) / 28)).toFixed(4));

  return {
    hospitalId: hospital.id,
    pathwayMatch,
    receivingBayReady,
    traumaTeamReady,
    imagingReady,
    freshnessScore,
    etaScore,
    observationAgeMinutes: ageMin,
    effectiveEtaMinutes: effectiveEta,
  };
}
