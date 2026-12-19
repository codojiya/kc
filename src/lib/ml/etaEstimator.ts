import type { CaseRecord, Hospital } from '@/types/domain';

export interface EtaEstimate {
  baselineMinutes: number;
  adjustedMinutes: number;
  lowerBoundMinutes: number;
  upperBoundMinutes: number;
  corridorLabel: string;
  closurePenaltyMinutes: number;
}

/**
 * Deterministic corridor ETA estimator for simulated Mumbai routes.
 * Applies a fixed detour penalty when a road closure scenario is active.
 */
export function estimateCorridorEta(
  hospital: Hospital,
  activeCase: CaseRecord,
  roadClosureActive: boolean
): EtaEstimate {
  const isAlternate =
    roadClosureActive || activeCase.routeVariant === 'alternate';
  const baselineMinutes = hospital.baseEtaMinutes;
  const closurePenaltyMinutes =
    isAlternate && hospital.id === 'H001' ? 6 : 0;
  const adjustedMinutes =
    activeCase.status === 'arrived' || activeCase.status === 'handed_over'
      ? 0
      : baselineMinutes + closurePenaltyMinutes;

  const spread = adjustedMinutes === 0 ? 0 : Math.max(2, Math.round(adjustedMinutes * 0.14));

  return {
    baselineMinutes,
    adjustedMinutes,
    lowerBoundMinutes: Math.max(0, adjustedMinutes - spread),
    upperBoundMinutes: adjustedMinutes + spread,
    corridorLabel: isAlternate
      ? 'Alternate illustrative detour'
      : 'Primary coastal corridor (demo)',
    closurePenaltyMinutes,
  };
}
