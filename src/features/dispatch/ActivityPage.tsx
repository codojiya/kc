'use client';

import { useMemo, useState } from 'react';
import { Clock3, RotateCcw } from 'lucide-react';
import { AppShell } from '@/components/demo/AppShell';
import { Button } from '@/components/ui/button';
import { cn, formatClockTime, formatRelativeAge } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';

export function ActivityPage() {
  const dataset = useDemoStore((s) => s.dataset);
  const resetDemo = useDemoStore((s) => s.resetDemo);
  const [caseFilter, setCaseFilter] = useState<string>('all');

  const caseIds = useMemo(
    () => Array.from(new Set(dataset.events.map((e) => e.caseId))),
    [dataset.events]
  );

  const filteredEvents = useMemo(
    () =>
      caseFilter === 'all'
        ? dataset.events
        : dataset.events.filter((e) => e.caseId === caseFilter),
    [dataset.events, caseFilter]
  );

  return (
    <AppShell
      title="Activity history."
      subtitle="Meaningful local event log persisted in your browser across same-origin tabs."
      defaultRole="dispatcher"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCaseFilter('all')}
            className={cn(
              'min-h-[38px] rounded-full border px-3.5 text-xs font-medium transition-colors',
              caseFilter === 'all'
                ? 'border-forest bg-forest text-canvas'
                : 'border-border bg-surface text-ink hover:bg-sage'
            )}
          >
            All events ({dataset.events.length})
          </button>
          {caseIds.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setCaseFilter(id)}
              className={cn(
                'min-h-[38px] rounded-full border px-3.5 text-xs font-medium transition-colors',
                caseFilter === id
                  ? 'border-forest bg-forest text-canvas'
                  : 'border-border bg-surface text-ink hover:bg-sage'
              )}
            >
              {id}
            </button>
          ))}
        </div>

        <Button size="sm" variant="secondary" onClick={resetDemo}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset seed log
        </Button>
      </div>

      <div className="rounded-card border border-border bg-surface divide-y divide-border">
        {filteredEvents.map((ev) => (
          <div
            key={ev.id}
            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full',
                  ev.kind === 'warning'
                    ? 'bg-[#B58918]'
                    : ev.kind === 'accepted'
                    ? 'bg-emerald'
                    : ev.kind === 'offline'
                    ? 'bg-error-fg'
                    : 'bg-forest/50'
                )}
                aria-hidden="true"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-ink">{ev.title}</p>
                  <span className="rounded-full bg-canvas border border-border px-2 py-0.5 text-[11px] font-medium text-muted">
                    {ev.caseId}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-muted">{ev.detail}</p>
                <p className="mt-1 text-xs text-forest">{ev.actorLabel}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-muted shrink-0">
              <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {formatClockTime(ev.createdAt)} · {formatRelativeAge(ev.createdAt)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
