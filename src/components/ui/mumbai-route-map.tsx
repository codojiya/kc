'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type LType from 'leaflet';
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

// Simulated demo coordinates placed on real South/Central Mumbai geography
const ORIGIN_LATLNG: [number, number] = [18.9322, 72.8264]; // Marine Drive / Churchgate area (demo origin)

const HOSPITAL_COORDS: Record<string, [number, number]> = {
  H001: [18.9696, 72.8432], // Harbour Demo (Mazgaon / Dockyard area)
  H002: [18.9986, 72.8295], // Central Demo (Lower Parel / Parel area)
  H003: [18.9548, 72.8085], // Westside Demo (Malabar / Pedder area)
  H004: [19.0178, 72.8562], // Eastbank Demo (Wadala / Sewri corridor)
  H005: [18.9750, 72.8258], // Palm Demo (Byculla / Mahalaxmi)
  H006: [19.0434, 72.8428], // Creekside Demo (Dadar / Mahim)
  H007: [19.0607, 72.8362], // Northpoint Demo (Bandra / Sion link)
  H008: [18.9220, 72.8347], // Seaview Demo (Colaba Promenade)
};

function getRouteWaypoints(
  hospitalId: string,
  variant: 'primary' | 'alternate'
): [number, number][] {
  const dest = HOSPITAL_COORDS[hospitalId] || HOSPITAL_COORDS.H001;

  if (variant === 'alternate') {
    // Alternate detour via western/central corridor avoiding blocked direct segment
    return [
      ORIGIN_LATLNG,
      [18.9480, 72.8240],
      [18.9700, 72.8180],
      [18.9920, 72.8250],
      [18.9980, 72.8400],
      dest,
    ];
  }

  if (hospitalId === 'H001') {
    return [
      ORIGIN_LATLNG,
      [18.9410, 72.8320],
      [18.9520, 72.8380],
      [18.9615, 72.8415],
      dest,
    ];
  }

  if (hospitalId === 'H004') {
    return [
      ORIGIN_LATLNG,
      [18.9440, 72.8330],
      [18.9670, 72.8420],
      [18.9920, 72.8510],
      dest,
    ];
  }

  const midLat = (ORIGIN_LATLNG[0] + dest[0]) / 2;
  const midLng = (ORIGIN_LATLNG[1] + dest[1]) / 2 + 0.004;
  return [ORIGIN_LATLNG, [midLat, midLng], dest];
}

function interpolateAlong(points: [number, number][], u: number): [number, number] {
  if (points.length === 0) return ORIGIN_LATLNG;
  if (points.length === 1 || u <= 0) return points[0];
  if (u >= 1) return points[points.length - 1];

  const segLens: number[] = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const d = Math.hypot(
      points[i + 1][0] - points[i][0],
      points[i + 1][1] - points[i][1]
    );
    segLens.push(d);
    total += d;
  }
  const target = total * u;
  let acc = 0;
  for (let i = 0; i < segLens.length; i++) {
    if (acc + segLens[i] >= target) {
      const local = segLens[i] === 0 ? 0 : (target - acc) / segLens[i];
      return [
        points[i][0] + (points[i + 1][0] - points[i][0]) * local,
        points[i][1] + (points[i + 1][1] - points[i][1]) * local,
      ];
    }
    acc += segLens[i];
  }
  return points[points.length - 1];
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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);
  const layerGroupRef = useRef<LType.LayerGroup | null>(null);
  const ambMarkerRef = useRef<LType.Marker | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const targetHospital = useMemo(() => {
    const id = activeCase?.assignedHospitalId || 'H001';
    return hospitals.find((h) => h.id === id) || hospitals[0];
  }, [hospitals, activeCase?.assignedHospitalId]);

  const variant: 'primary' | 'alternate' =
    activeCase?.routeVariant === 'alternate' ||
    (roadClosureActive && activeCase?.id === 'GH-0427')
      ? 'alternate'
      : 'primary';

  const activeRoutePts = useMemo(
    () => getRouteWaypoints(targetHospital.id, variant),
    [targetHospital.id, variant]
  );
  const primaryRoutePts = useMemo(
    () => getRouteWaypoints(targetHospital.id, 'primary'),
    [targetHospital.id]
  );

  // Initialize Leaflet once on client
  useEffect(() => {
    let cancelled = false;
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    import('leaflet').then((L) => {
      if (cancelled || !containerRef.current || mapRef.current) return;
      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center: [18.972, 72.833],
        zoom: compact ? 12 : 12,
        zoomControl: false,
        scrollWheelZoom: false,
        attributionControl: !compact,
      });

      if (!compact) {
        L.control.zoom({ position: 'bottomright' }).addTo(map);
      }

      // Free OpenStreetMap tiles — real Mumbai streets, no API key required
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      layerGroupRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setMapReady(true);

      // Trigger first resize after paint
      setTimeout(() => map.invalidateSize(), 120);
    });

    return () => {
      cancelled = true;
      setMapReady(false);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      layerGroupRef.current = null;
      ambMarkerRef.current = null;
    };
  }, [compact]);

  // Draw routes, pins, and fit bounds when state changes
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!mapReady || !L || !map || !group) return;

    group.clearLayers();
    ambMarkerRef.current = null;

    // Ghosted blocked direct route on closure
    if (variant === 'alternate') {
      L.polyline(primaryRoutePts, {
        color: '#943D31',
        weight: 4,
        dashArray: '8, 8',
        opacity: 0.72,
      }).addTo(group);

      const midBlocked = interpolateAlong(primaryRoutePts, 0.5);
      const blockedIcon = L.divIcon({
        className: 'gh-map-icon',
        html: `<div style="width:24px;height:24px;border-radius:999px;background:#943D31;color:#fff;border:2px solid #FFFEFA;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;box-shadow:0 4px 12px rgba(0,0,0,0.22);">×</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      L.marker(midBlocked, { icon: blockedIcon })
        .bindTooltip('Simulated road closure', { direction: 'top', offset: [0, -10] })
        .addTo(group);
    }

    // Active route casing + inner line
    L.polyline(activeRoutePts, {
      color: variant === 'alternate' ? '#5C4309' : '#053B2E',
      weight: compact ? 6 : 8,
      opacity: 0.9,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(group);

    L.polyline(activeRoutePts, {
      color: variant === 'alternate' ? '#EAB948' : '#10B981',
      weight: compact ? 3.5 : 4.5,
      opacity: 1,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(group);

    // Origin marker
    L.circleMarker(ORIGIN_LATLNG, {
      radius: 5,
      color: '#073F32',
      weight: 2.5,
      fillColor: '#FFFEFA',
      fillOpacity: 1,
    }).addTo(group);

    // Hospital markers
    const visibleHospitals = showAllPins
      ? hospitals
      : hospitals.filter(
          (h) => h.id === targetHospital.id || h.id === 'H002' || h.id === 'H003'
        );

    visibleHospitals.forEach((hospital) => {
      const coords = HOSPITAL_COORDS[hospital.id];
      if (!coords) return;

      const isTarget = hospital.id === targetHospital.id;
      const isSelected = selectedHospitalId === hospital.id;
      const isNeedsReview = isTarget && activeCase?.status === 'needs_review';
      const isUnavailable = hospital.id === 'H003' || !hospital.resources.receivingBay;
      const isStale = hospital.isStale;

      const bg = isNeedsReview
        ? '#9A6E0E'
        : isTarget
        ? '#073F32'
        : isStale
        ? '#B58918'
        : isUnavailable
        ? '#943D31'
        : '#4E6D61';

      const size = isTarget ? 28 : isSelected ? 24 : 20;
      const labelText = isTarget ? 'H' : hospital.id.replace('H00', '');

      const icon = L.divIcon({
        className: 'gh-map-icon',
        html: `<div style="width:${size}px;height:${size}px;border-radius:999px;background:${bg};color:#fff;border:2.5px solid #FFFEFA;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:${isTarget ? 12 : 10}px;font-family:Inter,sans-serif;box-shadow:0 4px 12px rgba(7,63,50,0.28);cursor:pointer;">${labelText}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker(coords, { icon });
      if (!compact) {
        marker.bindTooltip(
          `<strong>${hospital.shortName}</strong> · ${hospital.baseEtaMinutes} min (demo)`,
          { direction: 'top', offset: [0, -12] }
        );
      }
      if (onSelectHospital) {
        marker.on('click', () => onSelectHospital(hospital.id));
      }
      marker.addTo(group);
    });

    // Moving ambulance marker
    const progress = Math.max(0, Math.min(1, activeCase?.journeyProgress ?? 0.28));
    const ambCoords = interpolateAlong(activeRoutePts, progress);
    const ambIcon = L.divIcon({
      className: 'gh-map-icon',
      html: `<div style="width:26px;height:26px;border-radius:999px;background:#073F32;border:2.5px solid #FFFEFA;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(7,63,50,0.38);">
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M8 2L13 13L8 10.2L3 13L8 2Z" fill="#9BD8BA"/></svg>
      </div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
    });
    ambMarkerRef.current = L.marker(ambCoords, { icon: ambIcon, zIndexOffset: 500 }).addTo(group);

    // Smooth fit around active route
    const bounds = L.latLngBounds(
      showAllPins ? [...activeRoutePts, ...primaryRoutePts, ...Object.values(HOSPITAL_COORDS).slice(0, 4)] : activeRoutePts
    );
    map.fitBounds(bounds, { padding: [compact ? 18 : 34, compact ? 18 : 34], maxZoom: 13 });
  }, [
    mapReady,
    hospitals,
    targetHospital.id,
    activeCase?.status,
    activeCase?.journeyProgress,
    variant,
    selectedHospitalId,
    onSelectHospital,
    compact,
    showAllPins,
    activeRoutePts,
    primaryRoutePts,
  ]);

  // Smoothly update ambulance marker position on playback ticks
  useEffect(() => {
    const marker = ambMarkerRef.current;
    if (!marker) return;
    const progress = Math.max(0, Math.min(1, activeCase?.journeyProgress ?? 0.28));
    marker.setLatLng(interpolateAlong(activeRoutePts, progress));
  }, [activeCase?.journeyProgress, activeRoutePts]);

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-card border border-border bg-[#E4EAE3] flex flex-col',
        className
      )}
    >
      <div
        className={cn(
          'relative w-full z-0',
          compact ? 'aspect-[16/10] min-h-[170px]' : 'aspect-[4/3] sm:aspect-[16/10] min-h-[250px]'
        )}
      >
        <div ref={containerRef} className="h-full w-full" />

        {!compact && activeCase && (
          <div className="pointer-events-none absolute left-3 top-3 z-[450] flex items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface/95 px-3 py-1.5 text-xs font-medium text-ink shadow-soft">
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

      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-3 py-1.5 text-[11px] font-medium text-muted">
          <span>OpenStreetMap Mumbai · Fictional demo hospitals &amp; simulated route</span>
          <span className="hidden sm:inline">Not live GPS</span>
        </div>
      )}
    </div>
  );
}
