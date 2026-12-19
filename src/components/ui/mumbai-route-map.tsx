'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { CaseRecord, Hospital } from '@/types/domain';

interface MumbaiRouteMapProps {
  hospitals: Hospital[];
  activeCase?: CaseRecord;
  roadClosureActive?: boolean;
  selectedHospitalId?: string;
  onSelectHospital?: (hospitalId: string) => void;
  compact?: boolean;
  className?: string;
  showAllPins?: boolean;
}

const AMBULANCE_ORIGIN = { x: 108, y: 266 };

function buildRoutePath(
  targetX: number,
  targetY: number,
  variant: 'primary' | 'alternate'
): string {
  const { x: ox, y: oy } = AMBULANCE_ORIGIN;
  if (variant === 'alternate') {
    return `M ${ox} ${oy} C ${ox + 30} ${oy - 95}, 212 96, 304 92 S 410 108, ${targetX} ${targetY}`;
  }
  const midX1 = ox + (targetX - ox) * 0.32;
  const midY1 = oy - 18;
  const midX2 = ox + (targetX - ox) * 0.62;
  const midY2 = targetY + 26;
  return `M ${ox} ${oy} C ${midX1} ${midY1}, ${midX1 + 26} ${midY2 + 12}, ${midX2} ${midY2} S ${targetX - 36} ${targetY + 18}, ${targetX} ${targetY}`;
}

export function MumbaiRouteMap({
  hospitals,
  activeCase,
  roadClosureActive = false,
  selectedHospitalId,
  onSelectHospital,
  compact = false,
  className,
  showAllPins = true,
}: MumbaiRouteMapProps) {
  const targetHospital = useMemo(() => {
    const id = activeCase?.assignedHospitalId || 'H001';
    return hospitals.find((h) => h.id === id) || hospitals[0];
  }, [hospitals, activeCase?.assignedHospitalId]);

  const variant: 'primary' | 'alternate' =
    activeCase?.routeVariant === 'alternate' || (roadClosureActive && activeCase?.id === 'GH-0427')
      ? 'alternate'
      : 'primary';

  const primaryPathD = useMemo(
    () => buildRoutePath(targetHospital.mapX, targetHospital.mapY, 'primary'),
    [targetHospital.mapX, targetHospital.mapY]
  );
  const alternatePathD = useMemo(
    () => buildRoutePath(targetHospital.mapX, targetHospital.mapY, 'alternate'),
    [targetHospital.mapX, targetHospital.mapY]
  );

  const activePathD = variant === 'alternate' ? alternatePathD : primaryPathD;
  const pathRef = useRef<SVGPathElement | null>(null);
  const [markerPos, setMarkerPos] = useState({ x: AMBULANCE_ORIGIN.x, y: AMBULANCE_ORIGIN.y });

  const progress = Math.max(0, Math.min(1, activeCase?.journeyProgress ?? 0.24));

  useEffect(() => {
    const el = pathRef.current;
    if (!el) return;
    try {
      const total = el.getTotalLength();
      const pt = el.getPointAtLength(total * progress);
      setMarkerPos({ x: pt.x, y: pt.y });
    } catch {
      setMarkerPos({ x: AMBULANCE_ORIGIN.x, y: AMBULANCE_ORIGIN.y });
    }
  }, [activePathD, progress]);

  const visibleHospitals = showAllPins
    ? hospitals
    : hospitals.filter((h) => h.id === targetHospital.id || h.id === 'H002' || h.id === 'H003');

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-card border border-border bg-[#E7ECE2] flex flex-col',
        className
      )}
    >
      <div className={cn('relative w-full', compact ? 'aspect-[16/10]' : 'aspect-[16/10] sm:aspect-[16/9]')}>
        <svg
        viewBox="0 0 600 360"
        className="h-full w-full block"
        role="img"
        aria-label={`Illustrative Mumbai route map showing simulated route to ${targetHospital.name}, ETA ${
          activeCase?.status === 'arrived'
            ? 'Arrived'
            : `${activeCase?.etaMinutes ?? targetHospital.baseEtaMinutes} minutes`
        }`}
      >
        <defs>
          <linearGradient id="ghSeaGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#DCE7DC" />
            <stop offset="100%" stopColor="#CBDCCF" />
          </linearGradient>
          <linearGradient id="ghLandGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F3F1E8" />
            <stop offset="100%" stopColor="#EAE5D7" />
          </linearGradient>
        </defs>

        {/* Coastal water */}
        <rect width="600" height="360" fill="url(#ghSeaGrad)" />

        {/* Subtle sea contour lines */}
        <path
          d="M0 92 Q 70 110, 62 178 T 40 315"
          fill="none"
          stroke="#C2D3C5"
          strokeWidth="1.5"
        />
        <path
          d="M525 18 Q 558 100, 540 190 T 585 352"
          fill="none"
          stroke="#C2D3C5"
          strokeWidth="1.5"
        />

        {/* Illustrative Mumbai peninsula landmass */}
        <path
          d="M148 0 L504 0 C 520 55, 495 110, 520 172 C 542 228, 535 304, 498 360 L152 360 C 118 320, 82 292, 92 246 C 102 200, 128 168, 122 114 C 116 64, 134 26, 148 0 Z"
          fill="url(#ghLandGrad)"
          stroke="#D4D7C9"
          strokeWidth="1.5"
        />

        {/* Soft green parks */}
        <ellipse cx="268" cy="186" rx="46" ry="26" fill="#E1EADB" />
        <ellipse cx="424" cy="98" rx="34" ry="22" fill="#E1EADB" />
        <ellipse cx="194" cy="288" rx="30" ry="18" fill="#E1EADB" />

        {/* Secondary warm neutral road network */}
        <g stroke="#DCDAD0" strokeWidth="4.5" fill="none" strokeLinecap="round">
          <path d="M135 50 Q 250 68, 492 58" />
          <path d="M126 128 Q 285 118, 512 146" />
          <path d="M108 214 Q 278 192, 526 226" />
          <path d="M128 292 Q 290 278, 498 310" />
          <path d="M198 18 Q 186 168, 224 345" />
          <path d="M312 16 Q 326 178, 304 348" />
          <path d="M418 18 Q 402 184, 446 346" />
        </g>
        <g stroke="#F8F7F2" strokeWidth="2.1" fill="none" strokeLinecap="round">
          <path d="M135 50 Q 250 68, 492 58" />
          <path d="M126 128 Q 285 118, 512 146" />
          <path d="M108 214 Q 278 192, 526 226" />
          <path d="M128 292 Q 290 278, 498 310" />
          <path d="M198 18 Q 186 168, 224 345" />
          <path d="M312 16 Q 326 178, 304 348" />
          <path d="M418 18 Q 402 184, 446 346" />
        </g>

        {/* Primary corridor ghosted when closure active */}
        {variant === 'alternate' && (
          <g>
            <path
              d={primaryPathD}
              fill="none"
              stroke="#943D31"
              strokeWidth="3.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
              opacity="0.55"
            />
            <g transform="translate(270 218)">
              <rect x="-14" y="-12" width="28" height="24" rx="8" fill="#F6E4DF" stroke="#943D31" strokeWidth="1.4" />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fill="#943D31"
                fontSize="11"
                fontWeight="700"
                fontFamily="Inter, sans-serif"
              >
                ×
              </text>
            </g>
            <text
              x="270"
              y="246"
              textAnchor="middle"
              fill="#943D31"
              fontSize="10.5"
              fontWeight="600"
              fontFamily="Inter, sans-serif"
            >
              Simulated closure
            </text>
          </g>
        )}

        {/* Active route path halo */}
        <path
          d={activePathD}
          fill="none"
          stroke={variant === 'alternate' ? '#FFF0C2' : '#9BD8BA'}
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.58"
        />

        {/* Active route path */}
        <path
          ref={pathRef}
          d={activePathD}
          fill="none"
          stroke={variant === 'alternate' ? '#795A10' : '#008964'}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeDasharray={variant === 'alternate' ? '9 5' : undefined}
        />

        {/* Subtle label */}
        <text
          x="522"
          y="334"
          textAnchor="end"
          fill="#62685F"
          fontSize="12"
          fontStyle="italic"
          fontFamily="Georgia, serif"
          opacity="0.82"
        >
          Mumbai (Illustrative)
        </text>

        {/* Hospital pins */}
        {visibleHospitals.map((hospital) => {
          const isTarget = hospital.id === targetHospital.id;
          const isSelected = selectedHospitalId === hospital.id;
          const isNeedsReview = isTarget && activeCase?.status === 'needs_review';
          const isUnavailable =
            hospital.id === 'H003' || !hospital.resources.receivingBay;
          const isStale = hospital.isStale;

          const fillColor = isNeedsReview
            ? '#795A10'
            : isTarget
            ? '#073F32'
            : isStale
            ? '#B58918'
            : isUnavailable
            ? '#943D31'
            : '#4E6D61';

          const pinRadius = isTarget ? 14 : isSelected ? 11.5 : 9;

          return (
            <g
              key={hospital.id}
              transform={`translate(${hospital.mapX} ${hospital.mapY})`}
              className={onSelectHospital ? 'cursor-pointer' : undefined}
              onClick={() => onSelectHospital?.(hospital.id)}
              role={onSelectHospital ? 'button' : undefined}
              tabIndex={onSelectHospital ? 0 : undefined}
              aria-label={`${hospital.name} (${hospital.baseEtaMinutes} min demo ETA)`}
              onKeyDown={(e) => {
                if (onSelectHospital && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelectHospital(hospital.id);
                }
              }}
            >
              {(isTarget || isSelected) && (
                <circle
                  r={pinRadius + 7}
                  fill={isNeedsReview ? '#FFF0C2' : '#9BD8BA'}
                  fillOpacity="0.45"
                />
              )}
              <circle
                r={pinRadius}
                fill={fillColor}
                stroke="#FFFEFA"
                strokeWidth="2.4"
              />
              <text
                y={isTarget ? 4.5 : 3.5}
                textAnchor="middle"
                fill="#FFFEFA"
                fontSize={isTarget ? '12' : '9'}
                fontWeight="700"
                fontFamily="Inter, sans-serif"
              >
                {isTarget ? 'H' : hospital.id.replace('H00', '')}
              </text>
              {!compact && (isTarget || isSelected || hospital.id === 'H002' || hospital.id === 'H003') && (
                <g transform={`translate(0 ${pinRadius + 15})`}>
                  <rect
                    x="-46"
                    y="-10"
                    width="92"
                    height="17"
                    rx="8.5"
                    fill="#FFFEFA"
                    fillOpacity="0.92"
                    stroke="#DADDD3"
                    strokeWidth="0.9"
                  />
                  <text
                    y="2"
                    textAnchor="middle"
                    fill="#20251F"
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily="Inter, sans-serif"
                  >
                    {hospital.shortName}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Origin dot */}
        <circle
          cx={AMBULANCE_ORIGIN.x}
          cy={AMBULANCE_ORIGIN.y}
          r="5"
          fill="#FFFEFA"
          stroke="#073F32"
          strokeWidth="2.2"
        />

        {/* Moving Ambulance marker */}
        <g
          transform={`translate(${markerPos.x} ${markerPos.y})`}
          style={{ transition: 'transform 600ms linear' }}
        >
          <circle r="16" fill="#008964" fillOpacity="0.18" />
          <circle r="12" fill="#073F32" stroke="#FFFEFA" strokeWidth="2.4" />
          {/* Minimal ambulance silhouette */}
          <path
            d="M-6 2.5V-3.2H1.5L4.5 -0.4V2.5H-6Z"
            fill="#FFFEFA"
          />
          <circle cx="-3.2" cy="3.2" r="1.4" fill="#9BD8BA" />
          <circle cx="2.5" cy="3.2" r="1.4" fill="#9BD8BA" />
        </g>
      </svg>

      {/* Top overlay chip (case ETA only) */}
      {!compact && activeCase && (
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/95 px-3 py-1.5 text-xs font-medium text-ink shadow-soft backdrop-blur-[2px]">
            <span className="font-semibold">{activeCase.id}</span>
            <span className="text-muted">·</span>
            <span>
              {activeCase.status === 'arrived'
                ? 'Arrived'
                : activeCase.status === 'handed_over'
                ? 'Handed over'
                : `ETA ${activeCase.etaMinutes} min`}
            </span>
            {variant === 'alternate' && (
              <span className="rounded-full bg-warning-bg px-2 py-0.5 text-[11px] font-medium text-warning-fg">
                Alt route
              </span>
            )}
          </div>
        </div>
      )}

      {/* Honest label pinned to bottom strip so it never overlaps pins on mobile */}
      </div>
      {!compact && (
        <div className="flex items-center justify-between border-t border-border bg-surface/95 px-3 py-1.5 text-[11px] font-medium text-muted">
          <span>Illustrative Mumbai map · Simulated route</span>
          <span className="hidden sm:inline">Not live GPS</span>
        </div>
      )}
    </div>
  );
}
