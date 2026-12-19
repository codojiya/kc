import type { Role } from '@/types/domain';

export interface DemoPersona {
  role: Role;
  badgeId: string;
  shiftTag: string;
  department: string;
  summary: string;
}

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    role: 'dispatcher',
    badgeId: 'OP-MUM-01',
    shiftTag: 'SHIFT-DEMO-07',
    department: 'Mumbai Operations (Demo)',
    summary: 'Coordinate active cases, compare hospital readiness and trigger scenarios.',
  },
  {
    role: 'hospital',
    badgeId: 'HRB-ED-04',
    shiftTag: 'DESK-DEMO-01',
    department: 'Harbour Demo ED',
    summary: 'Accept or decline incoming pre-alerts and toggle readiness resources.',
  },
  {
    role: 'ambulance',
    badgeId: 'AMB-DEMO-01',
    shiftTag: 'CREW-DEMO-03',
    department: 'Mobile Unit 01 (Demo)',
    summary: 'Follow illustrative routes, log crew updates and mark arrival.',
  },
  {
    role: 'family',
    badgeId: 'FAM-0427',
    shiftTag: 'LINK-DEMO-27',
    department: 'Companion Link (Demo)',
    summary: 'View destination confirmation and ETA with clinical details omitted.',
  },
];

export function getPersonaByRole(role: Role): DemoPersona {
  return DEMO_PERSONAS.find((p) => p.role === role) || DEMO_PERSONAS[0];
}
