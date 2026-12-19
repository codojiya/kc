import type { CaseRecord, Hospital } from '@/types/domain';

export function generateHandoverBrief(
  activeCase: CaseRecord,
  assignedHospital: Hospital | undefined,
  fitScore?: number
): string {
  const etaText =
    activeCase.status === 'arrived'
      ? 'Arrived'
      : activeCase.status === 'handed_over'
      ? 'Handed over'
      : `${activeCase.etaMinutes} min (simulated)`;

  return [
    'GoldenHour Pre-Alert Brief (SIMULATED DEMO)',
    `Case: ${activeCase.id} | Unit: ${activeCase.ambulanceId}`,
    `Patient: ${activeCase.patientLabel}, Age ${activeCase.age ?? 'N/A'}`,
    `Report: ${activeCase.complaint}`,
    `Requested: ${activeCase.requestedResources.join(', ')}`,
    `Destination: ${assignedHospital?.name ?? activeCase.assignedHospitalId}${
      fitScore !== undefined ? ` (fit ${fitScore}/100)` : ''
    }`,
    `Route: ${
      activeCase.routeVariant === 'alternate'
        ? 'Alternate corridor (closure active)'
        : 'Primary illustrative corridor'
    }`,
    `ETA: ${etaText}`,
    'Note: Non-clinical prototype brief — synthetic data only.',
  ].join('\n');
}
