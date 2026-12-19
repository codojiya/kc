import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Navigation,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getCaseStatusMeta, getToneClasses } from '@/lib/status';
import type { CaseStatus } from '@/types/domain';

interface StatusBadgeProps {
  status: CaseStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const meta = getCaseStatusMeta(status);
  const Icon =
    status === 'accepted' || status === 'preparation' || status === 'handed_over'
      ? CheckCircle2
      : status === 'en_route'
      ? Navigation
      : status === 'needs_review'
      ? AlertTriangle
      : status === 'declined'
      ? XCircle
      : status === 'arrived'
      ? CheckCircle2
      : Clock3;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        getToneClasses(meta.tone),
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

interface SimulatedChipProps {
  label?: string;
  tone?: 'sage' | 'warning' | 'forest';
  className?: string;
}

export function SimulatedChip({
  label = 'Demo · Simulated data',
  tone = 'sage',
  className,
}: SimulatedChipProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap',
        tone === 'warning'
          ? 'bg-warning-bg text-warning-fg border-[#E7D49A]'
          : tone === 'forest'
          ? 'bg-mint/15 text-mint border-mint/30'
          : 'bg-sage text-forest border-border',
        className
      )}
    >
      {tone === 'warning' ? (
        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full shrink-0',
            tone === 'forest' ? 'bg-mint' : 'bg-emerald'
          )}
          aria-hidden="true"
        />
      )}
      {label}
    </span>
  );
}
