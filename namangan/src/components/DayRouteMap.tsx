import React from 'react';
import { Hotel, Lang, ScheduledStop } from '../types';

interface DayRouteMapProps {
  hotel: Hotel;
  stops: ScheduledStop[];
  lang: Lang;
  dayNumber: number;
}

export const DayRouteMap: React.FC<DayRouteMapProps> = ({
  hotel,
  stops,
  lang,
  dayNumber,
}) => {
  const allCoords: Array<[number, number]> = [
    hotel.coords,
    ...stops.map((s) => s.place.coords),
  ];

  const minLat = Math.min(...allCoords.map((c) => c[0])) - 0.015;
  const maxLat = Math.max(...allCoords.map((c) => c[0])) + 0.015;
  const minLng = Math.min(...allCoords.map((c) => c[1])) - 0.02;
  const maxLng = Math.max(...allCoords.map((c) => c[1])) + 0.02;

  const project = ([lat, lng]: [number, number]): { x: number; y: number } => {
    const w = 520;
    const h = 230;
    const pad = 34;
    const xRatio = (lng - minLng) / Math.max(0.01, maxLng - minLng);
    const yRatio = (maxLat - lat) / Math.max(0.01, maxLat - minLat);
    return {
      x: pad + xRatio * (w - pad * 2),
      y: pad + yRatio * (h - pad * 2),
    };
  };

  const hotelPt = project(hotel.coords);
  const stopPts = stops.map((s) => ({
    ...s,
    pt: project(s.place.coords),
  }));

  const polylinePoints = [hotelPt, ...stopPts.map((s) => s.pt)]
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const title =
    lang === 'uz'
      ? `${dayNumber}-kun marshruti xaritasi`
      : lang === 'ru'
        ? `Карта маршрута · День ${dayNumber}`
        : `Day ${dayNumber} Route Map`;

  const hotelLabel = lang === 'uz' ? 'Mehmonxona' : lang === 'ru' ? 'Отель' : 'Hotel';

  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center justify-between gap-4 mb-3">
        <h4 className="text-sm font-semibold text-neutral-900">{title}</h4>
        <div className="flex items-center gap-4 text-xs text-neutral-500">
          <span>
            ■ {hotelLabel}: {hotel.name[lang]}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {stops.length} {lang === 'uz' ? 'bekat' : lang === 'ru' ? 'точек' : 'stops'}
          </span>
        </div>
      </div>

      <div className="w-full overflow-hidden rounded-xl border border-white/80 bg-[#EFF4F3]/75">
        <svg viewBox="0 0 520 230" className="w-full h-52 block" role="img" aria-label={title}>
          <g stroke="#D5E0DD" strokeWidth="1" strokeDasharray="3 4">
            <line x1="0" y1="60" x2="520" y2="60" />
            <line x1="0" y1="120" x2="520" y2="120" />
            <line x1="0" y1="180" x2="520" y2="180" />
            <line x1="130" y1="0" x2="130" y2="230" />
            <line x1="260" y1="0" x2="260" y2="230" />
            <line x1="390" y1="0" x2="390" y2="230" />
          </g>

          {stopPts.length > 0 && (
            <polyline
              points={polylinePoints}
              fill="none"
              stroke="#0F766E"
              strokeWidth="2.2"
              strokeDasharray="6 4"
            />
          )}

          <g transform={`translate(${hotelPt.x}, ${hotelPt.y})`}>
            <rect x="-8" y="-8" width="16" height="16" rx="4" fill="#111827" stroke="#FFFFFF" strokeWidth="2" />
            <text
              x="0"
              y="-13"
              textAnchor="middle"
              className="fill-neutral-800 text-[10px] font-semibold"
            >
              {hotelLabel}
            </text>
          </g>

          {stopPts.map((s, idx) => (
            <g key={`${s.place.id}-${idx}`} transform={`translate(${s.pt.x}, ${s.pt.y})`}>
              <circle r="11" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2" />
              <text
                x="0"
                y="3.5"
                textAnchor="middle"
                className="fill-white text-[10px] font-bold"
              >
                {idx + 1}
              </text>
              <text
                x="0"
                y="21"
                textAnchor="middle"
                className="fill-neutral-700 text-[9px] font-medium"
              >
                {s.place.area[lang]}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};
