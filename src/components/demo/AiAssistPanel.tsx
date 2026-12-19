'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { generateHandoverBrief } from '@/lib/ml/briefGenerator';
import { estimateCorridorEta } from '@/lib/ml/etaEstimator';
import { rankHospitalsForCase } from '@/lib/ml/hospitalRanker';
import { cn } from '@/lib/utils';
import { useDemoStore } from '@/state/useDemoStore';
import type { CaseRecord } from '@/types/domain';

interface AiAssistPanelProps {
  activeCase: CaseRecord;
}

export function AiAssistPanel({ activeCase }: AiAssistPanelProps) {
  const dataset = useDemoStore((s) => s.dataset);
  const requestHospital = useDemoStore((s) => s.requestHospital);
  const [briefGenerated, setBriefGenerated] = useState(false);
  const [copied, setCopied] = useState(false);

  const ranked = useMemo(
    () =>
      rankHospitalsForCase(
        dataset.hospitals,
        activeCase,
        dataset.scenario.roadClosureActive
      ).slice(0, 3),
    [dataset.hospitals, activeCase, dataset.scenario.roadClosureActive]
  );

  const topCandidate = ranked[0];
  const assignedHospital = dataset.hospitals.find(
    (h) => h.id === activeCase.assignedHospitalId
  );
  const etaInfo = assignedHospital
    ? estimateCorridorEta(
        assignedHospital,
        activeCase,
        dataset.scenario.roadClosureActive
      )
    : undefined;

  const handoverBriefText = generateHandoverBrief(
    activeCase,
    assignedHospital,
    topCandidate?.rawScore
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(handoverBriefText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="Simulated AI coordination assistant"
      className="rounded-frame border border-emerald/30 bg-surface p-5 sm:p-6 shadow-soft"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest text-mint">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl leading-none text-ink">
                Coordination Assist
              </h2>
              <span className="rounded-full border border-emerald/30 bg-sage px-2.5 py-0.5 text-[11px] font-medium text-forest">
                TypeScript Scoring Engine · Demo
              </span>
            </div>
            <p className="mt-1 text-xs text-muted">
              Deterministic multi-criteria ranker with exponential freshness decay and softmax fit
              probabilities. Not clinical advice.
            </p>
          </div>
        </div>

        <Button
          size="sm"
          variant={briefGenerated ? 'secondary' : 'primary'}
          onClick={() => setBriefGenerated((v) => !v)}
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          {briefGenerated ? 'Hide handover brief' : 'Draft handover brief'}
        </Button>
      </div>

      {/* Live Scenario Insight Banner */}
      {(dataset.scenario.roadClosureActive || activeCase.status === 'needs_review') && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#E7D49A] bg-warning-bg px-4 py-3 text-xs text-warning-fg">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {activeCase.status === 'needs_review' ? (
                <>
                  <strong>Resource conflict detected:</strong> {assignedHospital?.name} withdrew a
                  required resource. Suggested next ready option:{' '}
                  <strong>{topCandidate.hospital.name}</strong> (fit score {topCandidate.rawScore}
                  /100).
                </>
              ) : (
                <>
                  <strong>Corridor shift detected:</strong> {etaInfo?.corridorLabel} adds +
                  {etaInfo?.closurePenaltyMinutes ?? 6} min ({etaInfo?.lowerBoundMinutes}–
                  {etaInfo?.upperBoundMinutes} min window). Notify receiving team.
                </>
              )}
            </span>
          </div>
          {activeCase.status === 'needs_review' &&
            topCandidate.hospital.id !== activeCase.assignedHospitalId && (
              <Button
                size="sm"
                variant="primary"
                className="shrink-0 h-8 text-xs"
                onClick={() => requestHospital(activeCase.id, topCandidate.hospital.id)}
              >
                Request {topCandidate.hospital.shortName}
              </Button>
            )}
        </div>
      )}

      {/* Fit Score Breakdown */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
        {ranked.map((item, idx) => (
          <div
            key={item.hospital.id}
            className={cn(
              'rounded-xl border p-4 transition-colors',
              idx === 0 ? 'border-emerald/45 bg-sage/45' : 'border-border bg-canvas'
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  #{idx + 1} · {Math.round(item.softmaxProbability * 100)}% relative fit
                </p>
                <p className="mt-0.5 text-sm font-semibold text-ink truncate">
                  {item.hospital.shortName}
                </p>
              </div>
              <span className="font-sans text-xl font-semibold text-forest shrink-0">
                {item.rawScore}
                <span className="text-xs font-normal text-muted">/100</span>
              </span>
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-border/80">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-300',
                  idx === 0 ? 'bg-emerald' : 'bg-forest/55'
                )}
                style={{ width: `${item.rawScore}%` }}
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-muted">
              {item.attributions.map((attr) => (
                <div key={attr.label} className="flex items-center justify-between gap-1">
                  <span>{attr.label}</span>
                  <span className="font-medium text-ink">+{attr.contribution}</span>
                </div>
              ))}
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2 text-[11px] text-muted">
              <span>{item.features.effectiveEtaMinutes} min ETA</span>
              <span className="inline-flex items-center gap-1 text-forest font-medium">
                {item.hospital.isStale ? (
                  'Verify stale tag'
                ) : (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-emerald" aria-hidden="true" />
                    {Math.round(item.features.freshnessScore * 100)}% fresh
                  </>
                )}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Generated Handover Brief */}
      {briefGenerated && (
        <div className="mt-4 rounded-xl border border-border bg-canvas p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-ink">
              Draft crew-to-hospital brief (simulated)
            </span>
            <Button size="sm" variant="secondary" className="h-8 text-xs" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy brief
                </>
              )}
            </Button>
          </div>
          <pre className="whitespace-pre-wrap font-mono text-[12px] leading-relaxed text-ink/90">
            {handoverBriefText}
          </pre>
        </div>
      )}
    </section>
  );
}
