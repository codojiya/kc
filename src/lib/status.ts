import type { CaseRecord, CaseStatus, Hospital, PathwayTag } from '@/types/domain';

export interface StatusPresentation {
  label: string;
  tone: 'emerald' | 'forest' | 'warning' | 'error' | 'neutral';
  description: string;
}

export function getCaseStatusMeta(status: CaseStatus): StatusPresentation {
  switch (status) {
    case 'sent':
      return {
        label: 'Request sent',
        tone: 'neutral',
        description: 'Pre-alert dispatched; awaiting hospital acknowledgement.',
      };
    case 'pending':
      return {
        label: 'Awaiting response',
        tone: 'warning',
        description: 'Hospital has not yet confirmed acceptance.',
      };
    case 'accepted':
      return {
        label: 'Accepted',
        tone: 'emerald',
        description: 'Receiving hospital confirmed acceptance.',
      };
    case 'preparation':
      return {
        label: 'Preparation started',
        tone: 'emerald',
        description: 'Receiving team is preparing resources before arrival.',
      };
    case 'en_route':
      return {
        label: 'En route',
        tone: 'emerald',
        description: 'Ambulance is moving toward the confirmed destination.',
      };
    case 'needs_review':
      return {
        label: 'Needs review',
        tone: 'warning',
        description: 'A readiness change affected the accepted hospital. Dispatch review required.',
      };
    case 'arrived':
      return {
        label: 'Arrived',
        tone: 'forest',
        description: 'Ambulance arrived at the hospital; handover pending.',
      };
    case 'handed_over':
      return {
        label: 'Handed over',
        tone: 'neutral',
        description: 'Hospital handover recorded in this demo session.',
      };
    case 'declined':
      return {
        label: 'Declined',
        tone: 'error',
        description: 'Hospital declined this pre-alert. Choose another facility.',
      };
  }
}

export function getPathwayLabel(pathway: PathwayTag): string {
  switch (pathway) {
    case 'trauma':
      return 'Trauma pathway';
    case 'cardiac':
      return 'Cardiac pathway';
    case 'obstetric':
      return 'Obstetric pathway';
    case 'general':
      return 'General receiving';
  }
}

export type HospitalMatchTier =
  | 'accepted'
  | 'pending'
  | 'ready'
  | 'verification'
  | 'unavailable';

export interface HospitalEvaluation {
  tier: HospitalMatchTier;
  badge: string;
  reason: string;
  tone: 'emerald' | 'warning' | 'error' | 'neutral';
  effectiveEta: number;
}

export function evaluateHospitalForCase(
  hospital: Hospital,
  activeCase: CaseRecord | undefined,
  roadClosureActive: boolean
): HospitalEvaluation {
  const effectiveEta =
    roadClosureActive && activeCase && hospital.id === activeCase.assignedHospitalId && activeCase.routeVariant === 'alternate'
      ? activeCase.etaMinutes
      : hospital.baseEtaMinutes;

  if (activeCase && activeCase.assignedHospitalId === hospital.id) {
    if (activeCase.status === 'needs_review') {
      return {
        tier: 'verification',
        badge: 'Needs review',
        reason: 'Receiving resource withdrawn after acceptance',
        tone: 'warning',
        effectiveEta,
      };
    }
    if (
      activeCase.status === 'accepted' ||
      activeCase.status === 'en_route' ||
      activeCase.status === 'preparation' ||
      activeCase.status === 'arrived' ||
      activeCase.status === 'handed_over'
    ) {
      return {
        tier: 'accepted',
        badge: activeCase.status === 'arrived' ? 'Arrived' : activeCase.status === 'handed_over' ? 'Handed over' : 'Accepted',
        reason:
          hospital.id === 'H001'
            ? 'Trauma team and bay ready'
            : 'Confirmed receiving hospital',
        tone: 'emerald',
        effectiveEta: activeCase.etaMinutes,
      };
    }
  }

  if (activeCase && activeCase.pendingHospitalId === hospital.id && activeCase.status !== 'accepted') {
    return {
      tier: 'pending',
      badge: 'Awaiting response',
      reason: 'Pre-alert sent; not yet accepted',
      tone: 'warning',
      effectiveEta: hospital.baseEtaMinutes,
    };
  }

  const requiredPathway = activeCase?.pathway ?? 'trauma';
  const hasCapability = hospital.capabilities.includes(requiredPathway);

  if (!hasCapability || !hospital.resources.receivingBay) {
    return {
      tier: 'unavailable',
      badge: 'Required service unavailable',
      reason: !hospital.resources.receivingBay
        ? 'Receiving bay unavailable'
        : `No ${requiredPathway} service tag`,
      tone: 'error',
      effectiveEta,
    };
  }

  if (requiredPathway === 'trauma' && !hospital.resources.traumaTeam) {
    return {
      tier: 'unavailable',
      badge: 'Required service unavailable',
      reason: 'No trauma team available',
      tone: 'error',
      effectiveEta,
    };
  }

  if (requiredPathway === 'trauma' && !hospital.resources.imaging) {
    return {
      tier: 'unavailable',
      badge: 'Imaging unavailable',
      reason: 'Requested imaging tag currently off',
      tone: 'error',
      effectiveEta,
    };
  }

  if (hospital.isStale) {
    return {
      tier: 'verification',
      badge: 'Verification required',
      reason: 'Readiness update is older than 30 min',
      tone: 'warning',
      effectiveEta,
    };
  }

  return {
    tier: 'ready',
    badge: 'Ready (demo)',
    reason: `Matching ${requiredPathway} demo tags`,
    tone: 'neutral',
    effectiveEta,
  };
}

export function getToneClasses(tone: 'emerald' | 'forest' | 'warning' | 'error' | 'neutral'): string {
  switch (tone) {
    case 'emerald':
      return 'bg-emerald text-white border-emerald';
    case 'forest':
      return 'bg-forest text-white border-forest';
    case 'warning':
      return 'bg-warning-bg text-warning-fg border-[#E7D49A]';
    case 'error':
      return 'bg-error-bg text-error-fg border-[#E4C5BC]';
    case 'neutral':
      return 'bg-sage text-forest border-border';
  }
}

export function getActiveCasesCount(cases: CaseRecord[]): number {
  return cases.filter((c) => !c.isCompleted).length;
}

export function getAwaitingCount(cases: CaseRecord[]): number {
  return cases.filter(
    (c) => !c.isCompleted && (c.status === 'pending' || c.status === 'sent' || Boolean(c.pendingHospitalId))
  ).length;
}
