'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, Clock3, RefreshCw, Search, ShieldAlert, XCircle } from 'lucide-react';
import { AppShell } from '@/components/demo/AppShell';
import { Button } from '@/components/ui/button';
import { evaluateHospitalForCase, getToneClasses } from '@/lib/status';
import { cn, formatRelativeAge } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';
import type { PathwayTag } from '@/types/domain';

export function HospitalsPage() {
  const dataset = useDemoStore((s) => s.dataset);
  const verifyHospitalFreshness = useDemoStore((s) => s.verifyHospitalFreshness);
  const requestHospital = useDemoStore((s) => s.requestHospital);

  const [query, setQuery] = useState('');
  const [pathwayFilter, setPathwayFilter] = useState<PathwayTag | 'all'>('all');
  const [freshnessFilter, setFreshnessFilter] = useState<'all' | 'fresh' | 'stale'>('all');

  const activeCase = dataset.cases.find((c) => c.id === dataset.selectedCaseId);

  const filtered = useMemo(() => {
    return dataset.hospitals.filter((h) => {
      const matchesQuery =
        !query.trim() ||
        h.name.toLowerCase().includes(query.toLowerCase()) ||
        h.zone.toLowerCase().includes(query.toLowerCase()) ||
        h.summaryCondition.toLowerCase().includes(query.toLowerCase());
      const matchesPathway = pathwayFilter === 'all' || h.capabilities.includes(pathwayFilter);
      const matchesFreshness =
        freshnessFilter === 'all' ||
        (freshnessFilter === 'stale' ? h.isStale : !h.isStale);
      return matchesQuery && matchesPathway && matchesFreshness;
    });
  }, [dataset.hospitals, query, pathwayFilter, freshnessFilter]);

  const clearFilters = () => {
    setQuery('');
    setPathwayFilter('all');
    setFreshnessFilter('all');
  };

  return (
    <AppShell
      title="Hospital directory."
      subtitle="All eight facilities are fictional demo entries with simulated readiness tags and travel times."
      defaultRole="dispatcher"
    >
      {/* Filters */}
      <div className="rounded-card border border-border bg-surface p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search fictional hospitals or zones..."
            aria-label="Search hospitals"
            className="w-full h-11 rounded-full border border-border bg-canvas pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/25"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'trauma', 'cardiac', 'obstetric', 'general'] as const).map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setPathwayFilter(tag)}
              className={cn(
                'min-h-[38px] rounded-full border px-3.5 text-xs font-medium capitalize transition-colors',
                pathwayFilter === tag
                  ? 'border-forest bg-forest text-canvas'
                  : 'border-border bg-canvas text-ink hover:bg-sage'
              )}
            >
              {tag === 'all' ? 'All pathways' : tag}
            </button>
          ))}

          <select
            aria-label="Filter by freshness"
            value={freshnessFilter}
            onChange={(e) => setFreshnessFilter(e.target.value as 'all' | 'fresh' | 'stale')}
            className="h-[38px] rounded-full border border-border bg-canvas px-3 text-xs font-medium text-ink"
          >
            <option value="all">All freshness</option>
            <option value="fresh">Fresh (&lt; 30m)</option>
            <option value="stale">Stale (verify)</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-card border border-border bg-surface p-10 text-center">
          <p className="font-display text-3xl text-ink">No matching demo hospitals</p>
          <p className="mt-1 text-sm text-muted">
            Adjust your search or pathway filters to see all eight fictional facilities.
          </p>
          <Button className="mt-5" variant="secondary" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((hospital) => {
            const evalInfo = evaluateHospitalForCase(
              hospital,
              activeCase,
              dataset.scenario.roadClosureActive
            );

            return (
              <article
                key={hospital.id}
                className="rounded-card border border-border bg-surface p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                        {hospital.id} · {hospital.zone}
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-ink">{hospital.name}</h2>
                    </div>
                    <span
                      className={cn(
                        'inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap',
                        getToneClasses(evalInfo.tone)
                      )}
                    >
                      {evalInfo.badge}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-muted">{hospital.summaryCondition}</p>

                  {/* Resource checks */}
                  <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                    {[
                      { label: 'Bay', ok: hospital.resources.receivingBay },
                      { label: 'Trauma team', ok: hospital.resources.traumaTeam },
                      { label: 'Imaging', ok: hospital.resources.imaging },
                    ].map((res) => (
                      <div
                        key={res.label}
                        className={cn(
                          'flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium',
                          res.ok
                            ? 'border-border bg-sage/60 text-forest'
                            : 'border-[#E4C5BC] bg-error-bg/70 text-error-fg'
                        )}
                      >
                        {res.ok ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span className="truncate">{res.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span className="font-semibold text-ink">
                      {hospital.baseEtaMinutes} min ETA
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {hospital.isStale ? (
                        <ShieldAlert className="h-3.5 w-3.5 text-warning-fg" aria-hidden="true" />
                      ) : (
                        <Clock3 className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                      )}
                      {formatRelativeAge(hospital.observedAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {hospital.isStale && (
                      <Button
                        size="sm"
                        variant="warning"
                        onClick={() => verifyHospitalFreshness(hospital.id)}
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        Verify
                      </Button>
                    )}
                    {activeCase &&
                      activeCase.assignedHospitalId !== hospital.id &&
                      hospital.resources.receivingBay && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => requestHospital(activeCase.id, hospital.id)}
                        >
                          Request for {activeCase.id}
                        </Button>
                      )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
