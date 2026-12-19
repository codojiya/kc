import type { CaseRecord, Hospital } from '@/types/domain';
import { extractReadinessFeatures, type ReadinessFeatureVector } from './features';

export interface RankingWeights {
  pathwayMatch: number;
  receivingBay: number;
  traumaTeam: number;
  imaging: number;
  freshness: number;
  eta: number;
}

export const DEFAULT_RANKING_WEIGHTS: RankingWeights = {
  pathwayMatch: 0.3,
  receivingBay: 0.2,
  traumaTeam: 0.16,
  imaging: 0.1,
  freshness: 0.14,
  eta: 0.1,
};

export interface FactorAttribution {
  label: string;
  contribution: number; // percentage points out of 100
}

export interface RankedHospitalResult {
  hospital: Hospital;
  features: ReadinessFeatureVector;
  rawScore: number; // 0..100
  softmaxProbability: number; // 0..1 across candidate set
  attributions: FactorAttribution[];
}

function softmax(values: number[], temperature: number = 14): number[] {
  if (values.length === 0) return [];
  const maxVal = Math.max(...values);
  const exps = values.map((v) => Math.exp((v - maxVal) / temperature));
  const sum = exps.reduce((acc, n) => acc + n, 0) || 1;
  return exps.map((e) => Number((e / sum).toFixed(4)));
}

/**
 * Deterministic multi-criteria hospital ranker running 100% locally in TypeScript.
 * Used strictly for transparent hackathon demonstration scoring — not clinical advice.
 */
export function rankHospitalsForCase(
  hospitals: Hospital[],
  activeCase: CaseRecord,
  roadClosureActive: boolean,
  weights: RankingWeights = DEFAULT_RANKING_WEIGHTS
): RankedHospitalResult[] {
  const scored = hospitals.map((hospital) => {
    const f = extractReadinessFeatures(hospital, activeCase, roadClosureActive);

    const pPts = f.pathwayMatch * weights.pathwayMatch * 100;
    const bPts = f.receivingBayReady * weights.receivingBay * 100;
    const tPts = f.traumaTeamReady * weights.traumaTeam * 100;
    const iPts = f.imagingReady * weights.imaging * 100;
    const frPts = f.freshnessScore * weights.freshness * 100;
    const ePts = f.etaScore * weights.eta * 100;

    const rawScore = Math.min(99, Math.round(pPts + bPts + tPts + iPts + frPts + ePts));

    const attributions: FactorAttribution[] = [
      { label: 'Pathway match', contribution: Math.round(pPts) },
      { label: 'Resources', contribution: Math.round(bPts + tPts + iPts) },
      { label: 'Freshness', contribution: Math.round(frPts) },
      { label: 'Travel ETA', contribution: Math.round(ePts) },
    ];

    return { hospital, features: f, rawScore, attributions };
  });

  const sorted = scored.sort((a, b) => b.rawScore - a.rawScore);
  const probs = softmax(sorted.map((s) => s.rawScore));

  return sorted.map((entry, idx) => ({
    ...entry,
    softmaxProbability: probs[idx] ?? 0,
  }));
}
