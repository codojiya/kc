import type { Role } from '@/types/domain';

export interface RolePermissions {
  canCreateCase: boolean;
  canAcceptOrDecline: boolean;
  canToggleReadiness: boolean;
  canUpdateCrewNote: boolean;
  canMarkArrived: boolean;
  canMarkHandedOver: boolean;
  canViewClinicalDetails: boolean;
  canRunScenarios: boolean;
}

const PERMISSION_MAP: Record<Role, RolePermissions> = {
  dispatcher: {
    canCreateCase: true,
    canAcceptOrDecline: false,
    canToggleReadiness: false,
    canUpdateCrewNote: true,
    canMarkArrived: false,
    canMarkHandedOver: false,
    canViewClinicalDetails: true,
    canRunScenarios: true,
  },
  hospital: {
    canCreateCase: false,
    canAcceptOrDecline: true,
    canToggleReadiness: true,
    canUpdateCrewNote: false,
    canMarkArrived: false,
    canMarkHandedOver: true,
    canViewClinicalDetails: true,
    canRunScenarios: true,
  },
  ambulance: {
    canCreateCase: false,
    canAcceptOrDecline: false,
    canToggleReadiness: false,
    canUpdateCrewNote: true,
    canMarkArrived: true,
    canMarkHandedOver: false,
    canViewClinicalDetails: true,
    canRunScenarios: true,
  },
  family: {
    canCreateCase: false,
    canAcceptOrDecline: false,
    canToggleReadiness: false,
    canUpdateCrewNote: false,
    canMarkArrived: false,
    canMarkHandedOver: false,
    canViewClinicalDetails: false,
    canRunScenarios: false,
  },
};

export function getPermissionsForRole(role: Role): RolePermissions {
  return PERMISSION_MAP[role];
}
