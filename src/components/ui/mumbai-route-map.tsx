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

const ORIGIN = { x: 132, y: 268 };

// Clean, road-snapped waypoints following the illustrative arterial grid
function getRoutePoints(
  hospitalId: string,
  targetX: number,
  targetY: number,
  variant: 'primary' | 'alternate'
): Array<[number, number]> {
  if (variant === 'alternate') {
    // Alternate route detours north via Central corridor
    return [
      [ORIGIN.x, ORIGIN.y],
      [158, 224],
      [196, 178],
      [252, 134],
      [318, 122],
      [386, 128],
      [targetX, targetY],
    ];
  }

  if (hospitalId === 'H001') {
    return [
      [ORIGIN.x, ORIGIN.y],
      [182, 248],
      [246, 232],
      [296, 206],
      [352, 186],
      [402, 174],
      [targetX, targetY],
    ];
  }

  if (hospitalId === 'H004') {
    return [
      [ORIGIN.x, ORIGIN.y],
      [186, 252],
      [256, 244],
      [338, 242],
      [404, 256],
      [452, 268],
      [targetX, targetY],
    ];
  }

  const midX = Math.round((ORIGIN.x + targetX) / 2);
  const midY = Math.round((ORIGIN.y + targetY) / 2 + 10);
  return [
    [ORIGIN.x, ORIGIN.y],
    [ORIGIN.x + 28, ORIGIN.y - 16],
    [midX, midY],
    [targetX - 24, targetY + 8],
    [targetX, targetY],
  ];
}

function pointsToRoundedPath(pts: Array<[number, number]>, radius: number = 14): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[i + 1];

    const v1x = cx - px;
    const v1y = cy - py;
    const len1 = Math.hypot(v1x, v1y) || 1;
    const v2x = nx - cx;
    const v2y = ny - cy;
    const len2 = Math.hypot(v2x, v2y) || 1;

    const r = Math.min(radius, len1 * 0.42, len2 * 0.42);
    const sx = cx - (v1x / len1) * r;
    const sy = cy - (v1y / len1) * r;
    const ex = cx + (v2x / len2) * r;
    const ey = cy + (v2y / len2) * r;

    d += ` L ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx} ${cy}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return d;
}

const CITY_BLOCKS: Array<[number, number, number, number, number?]> = [
  [162, 74, 42, 26],
  [218, 70, 56, 30],
  [288, 66, 48, 28],
  [348, 70, 52, 24],
  [412, 72, 46, 26],
  [154, 118, 38, 34],
  [208, 114, 52, 28],
  [274, 112, 42, 22],
  [330, 114, 58, 26],
  [400, 116, 44, 28],
  [456, 120, 32, 32],
  [148, 168, 44, 30],
  [206, 158, 46, 28],
  [266, 154, 50, 26],
  [330, 158, 42, 28],
  [386, 162, 32, 24],
  [168, 214, 42, 28],
  [224, 204, 46, 26],
  [284, 200, 48, 28],
  [348, 204, 50, 24],
  [414, 206, 46, 28],
  [184, 262, 54, 28],
  [254, 254, 48, 26],
  [318, 258, 52, 28],
  [386, 254, 48, 26],
  [448, 250, 38, 26],
  [204, 302, 50, 24],
  [272, 298, 58, 24],
  [346, 300, 50, 24],
];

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
    activeCase?.routeVariant === 'alternate' ||
    (roadClosureActive && activeCase?.id === 'GH-0427')
      ? 'alternate'
      : 'primary';

  const primaryPathD = useMemo(
    () =>
      pointsToRoundedPath(
        getRoutePoints(targetHospital.id, targetHospital.mapX, targetHospital.mapY, 'primary')
      ),
    [targetHospital.id, targetHospital.mapX, targetHospital.mapY]
  );

  const alternatePathD = useMemo(
    () =>
      pointsToRoundedPath(
        getRoutePoints(targetHospital.id, targetHospital.mapX, targetHospital.mapY, 'alternate')
      ),
    [targetHospital.id, targetHospital.mapX, targetHospital.mapY]
  );

  const activePathD = variant === 'alternate' ? alternatePathD : primaryPathD;
  const pathRef = useRef<SVGPathElement | null>(null);
  const [markerPos, setMarkerPos] = useState({ x: ORIGIN.x, y: ORIGIN.y });

  const progress = Math.max(0, Math.min(1, activeCase?.journeyProgress ?? 0.28));

  useEffect(() => {
    const el = pathRef.current;
    if (!el) return;
    try {
      const total = el.getTotalLength();
      const pt = el.getPointAtLength(total * progress);
      setMarkerPos({ x: pt.x, y: pt.y });
    } catch {
      setMarkerPos({ x: ORIGIN.x, y: ORIGIN.y });
    }
  }, [activePathD, progress]);

  const visibleHospitals = showAllPins
    ? hospitals
    : hospitals.filter((h) => h.id === targetHospital.id || h.id === 'H002' || h.id === 'H003');

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-card border border-border bg-[#D7E3DD] flex flex-col',
        className
      )}
    >
      <div
        className={cn(
          'relative w-full',
          compact ? 'aspect-[16/10]' : 'aspect-[16/10] sm:aspect-[16/9]'
        )}
      >
        <svg
          viewBox="0 0 600 360"
          className="h-full w-full block"
          role="img"
          aria-label={`Illustrative Mumbai street map showing simulated route to ${targetHospital.name}, ETA ${
            activeCase?.status === 'arrived'
              ? 'Arrived'
              : `${activeCase?.etaMinutes ?? targetHospital.baseEtaMinutes} minutes`
          }`}
        >
          <defs>
            <filter id="ghPinShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#073F32" floodOpacity="0.22" />
            </filter>
          </defs>

          {/* Coastal Arabian Sea / Harbour water */}
          <rect width="600" height="360" fill="#D5E3DC" />
          {/* Subtle bathymetry contour */}
          <path
            d="M0 120 L78 134 L94 198 L72 268 L112 328 L138 360 L0 360 Z"
            fill="#C8DAD1"
            opacity="0.6"
          />
          <path
            d="M524 0 L600 0 L600 360 L534 360 L512 288 L544 212 L528 118 L516 54 Z"
            fill="#C8DAD1"
            opacity="0.6"
          />

          {/* Realistic South Mumbai Peninsula Landmass */}
          <path
            d="M150 0 L488 0 L496 62 L512 114 L506 164 L526 218 L512 276 L496 332 L478 360 L158 360 L132 318 L108 272 L120 226 L112 178 L128 122 L134 62 Z"
            fill="#F1EFE7"
            stroke="#C2CCC2"
            strokeWidth="1.2"
          />

          {/* Waterfront promenade edge (Marine Drive feel) */}
          <path
            d="M158 360 L132 318 L108 272 L120 226 L112 178 L128 122 L134 62 L150 0"
            fill="none"
            stroke="#E5E0D0"
            strokeWidth="5"
          />

          {/* Subtle parks & green spaces */}
          <path d="M214 148 L254 144 L258 176 L216 180 Z" fill="#DDE7D7" />
          <path d="M388 86 L444 82 L448 112 L392 116 Z" fill="#DDE7D7" />
          <path d="M168 274 L214 268 L220 294 L174 298 Z" fill="#DDE7D7" />

          {/* Urban building parcel blocks */}
          <g fill="#E7E5DB" stroke="#DEDCD1" strokeWidth="0.6">
            {CITY_BLOCKS.map(([x, y, w, h], idx) => (
              <rect key={idx} x={x} y={y} width={w} height={h} rx="2" />
            ))}
          </g>

          {/* Minor street grid */}
          <g stroke="#FAF9F5" strokeWidth="1.6" fill="none">
            <line x1="138" y1="62" x2="492" y2="62" />
            <line x1="126" y1="108" x2="508" y2="108" />
            <line x1="120" y1="150" x2="508" y2="150" />
            <line x1="118" y1="196" x2="520" y2="196" />
            <line x1="118" y1="244" x2="516" y2="244" />
            <line x1="134" y1="292" x2="504" y2="292" />
            <line x1="138" y1="330" x2="492" y2="330" />

            <line x1="164" y1="0" x2="156" y2="360" />
            <line x1="210" y1="0" x2="204" y2="360" />
            <line x1="262" y1="0" x2="258" y2="360" />
            <line x1="316" y1="0" x2="314" y2="360" />
            <line x1="376" y1="0" x2="378" y2="360" />
            <line x1="436" y1="0" x2="444" y2="360" />
          </g>

          {/* Major Arterial Highways (casing + crisp white fill) */}
          <g stroke="#CFD3C8" strokeWidth="6.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M132 268 L182 248 L246 232 L296 206 L352 186 L402 174 L478 156" />
            <path d="M158 224 L196 178 L252 134 L318 122 L386 128 L496 132" />
            <path d="M238 0 L246 120 L256 244 L268 360" />
            <path d="M402 0 L392 140 L404 256 L418 360" />
          </g>
          <g stroke="#FFFEFA" strokeWidth="3.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M132 268 L182 248 L246 232 L296 206 L352 186 L402 174 L478 156" />
            <path d="M158 224 L196 178 L252 134 L318 122 L386 128 L496 132" />
            <path d="M238 0 L246 120 L256 244 L268 360" />
            <path d="M402 0 L392 140 L404 256 L418 360" />
          </g>

          {/* Subtle district cartographic labels */}
          {!compact && (
            <g
              fill="#6C756A"
              fontSize="8.5"
              fontWeight="600"
              letterSpacing="0.14em"
              fontFamily="Inter, sans-serif"
              opacity="0.72"
            >
              <text x="58" y="218" textAnchor="middle" fill="#4E6B62">
                ARABIAN
              </text>
              <text x="58" y="230" textAnchor="middle" fill="#4E6B62">
                SEA
              </text>
              <text x="556" y="182" textAnchor="middle" fill="#4E6B62">
                HARBOUR
              </text>
              <text x="200" y="96">WORLI</text>
              <text x="326" y="96">DADAR</text>
              <text x="200" y="284">BACK BAY</text>
              <text x="356" y="344">SOUTH MUMBAI</text>
            </g>
          )}

          {/* Ghosted closed corridor when road closure active */}
          {variant === 'alternate' && (
            <g>
              <path
                d={primaryPathD}
                fill="none"
                stroke="#943D31"
                strokeWidth="3"
                strokeDasharray="5 5"
                strokeLinecap="round"
                opacity="0.65"
              />
              <g transform="translate(296 206)" filter="url(#ghPinShadow)">
                <circle r="10" fill="#943D31" stroke="#FFFEFA" strokeWidth="2" />
                <path d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5" stroke="#FFFEFA" strokeWidth="1.8" strokeLinecap="round" />
              </g>
              {!compact && (
                <g transform="translate(296 226)">
                  <rect x="-42" y="-8" width="84" height="16" rx="8" fill="#F6E4DF" stroke="#943D31" strokeWidth="0.9" />
                  <text y="3" textAnchor="middle" fill="#943D31" fontSize="8.5" fontWeight="600" fontFamily="Inter, sans-serif">
                    Closed segment
                  </text>
                </g>
              )}
            </g>
          )}

          {/* Navigation-style Active Route (outer casing + solid inner path) */}
          <path
            d={activePathD}
            fill="none"
            stroke={variant === 'alternate' ? '#5C4309' : '#053B2E'}
            strokeWidth="6.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.9"
          />
          <path
            ref={pathRef}
            d={activePathD}
            fill="none"
            stroke={variant === 'alternate' ? '#EAB948' : '#10B981'}
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Hospital pins */}
          {visibleHospitals.map((hospital) => {
            const isTarget = hospital.id === targetHospital.id;
            const isSelected = selectedHospitalId === hospital.id;
            const isNeedsReview = isTarget && activeCase?.status === 'needs_review';
            const isUnavailable = hospital.id === 'H003' || !hospital.resources.receivingBay;
            const isStale = hospital.isStale;

            const fillColor = isNeedsReview
              ? '#9A6E0E'
              : isTarget
              ? '#073F32'
              : isStale
              ? '#B58918'
              : isUnavailable
              ? '#943D31'
              : '#4E6D61';

            const pinR = isTarget ? 12 : isSelected ? 10 : 7.5;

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
                {isTarget && (
                  <circle
                    r={pinR + 6}
                    fill={isNeedsReview ? '#FFF0C2' : '#9BD8BA'}
                    fillOpacity="0.45"
                  />
                )}
                <circle
                  r={pinR}
                  fill={fillColor}
                  stroke="#FFFEFA"
                  strokeWidth="2.2"
                  filter="url(#ghPinShadow)"
                />
                <text
                  y={isTarget ? 4 : 3}
                  textAnchor="middle"
                  fill="#FFFEFA"
                  fontSize={isTarget ? '11' : '8'}
                  fontWeight="700"
                  fontFamily="Inter, sans-serif"
                >
                  {isTarget ? 'H' : hospital.id.replace('H00', '')}
                </text>
                {!compact &&
                  (isTarget || isSelected || hospital.id === 'H002' || hospital.id === 'H003') && (
                    <g transform={`translate(0 ${pinR + 14})`}>
                      <rect
                        x="-42"
                        y="-9"
                        width="84"
                        height="16"
                        rx="4"
                        fill="#FFFEFA"
                        fillOpacity="0.96"
                        stroke="#C8CEC3"
                        strokeWidth="0.9"
                      />
                      <text
                        y="2"
                        textAnchor="middle"
                        fill="#20251F"
                        fontSize="8.8"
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

          {/* Origin marker */}
          <circle
            cx={ORIGIN.x}
            cy={ORIGIN.y}
            r="5"
            fill="#FFFEFA"
            stroke="#073F32"
            strokeWidth="2.2"
          />

          {/* Moving navigation puck (Ambulance) */}
          <g
            transform={`translate(${markerPos.x} ${markerPos.y})`}
            style={{ transition: 'transform 550ms linear' }}
            filter="url(#ghPinShadow)"
          >
            <circle r="11.5" fill="#073F32" stroke="#FFFEFA" strokeWidth="2.4" />
            <path d="M-3.2 4 L0 -5.2 L3.2 4 L0 2.1 Z" fill="#9BD8BA" />
          </g>
        </svg>

        {/* Crisp ETA Pill */}
        {!compact && activeCase && (
          <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface/96 px-3 py-1.5 text-xs font-medium text-ink shadow-soft">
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
                <span className="rounded bg-warning-bg px-1.5 py-0.5 text-[10px] font-semibold text-warning-fg">
                  Detour
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Clean footer strip */}
      {!compact && (
        <div className="flex items-center justify-between border-t border-border bg-surface px-3 py-1.5 text-[11px] font-medium text-muted">
          <span>Illustrative South Mumbai street grid · Simulated route</span>
          <span className="hidden sm:inline">Not live GPS</span>
        </div>
      )}
    </div>
  );
}
