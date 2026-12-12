import { useMemo } from 'react'

const DAY_COLORS = ['#b4512a', '#3c5747', '#3d6480', '#9a7626', '#6b4c72', '#4f6b4a', '#8a4b3a', '#456073']
const W = 480
const H = 360
const PAD = 44

export default function ProximityMap({ hotel, stops }) {
  const uniqueStops = useMemo(() => {
    const seen = new Set()
    return stops.filter((stop) => {
      if (!stop.coords) return false
      const key = `${stop.title}|${stop.coords.lat}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [stops])

  const geometry = useMemo(() => {
    if (!hotel) return null
    const points = [{ lat: hotel.lat, lng: hotel.lng, kind: 'hotel' }].concat(
      uniqueStops.map((s) => ({ lat: s.coords.lat, lng: s.coords.lng, kind: 'poi' })),
    )
    const lats = points.map((p) => p.lat)
    const lngs = points.map((p) => p.lng)
    const latSpan = Math.max(0.018, Math.max(...lats) - Math.min(...lats))
    const lngSpan = Math.max(0.018, Math.max(...lngs) - Math.min(...lngs))
    const scale = Math.min((W - PAD * 2) / lngSpan, (H - PAD * 2) / latSpan)
    const cx = (Math.max(...lngs) + Math.min(...lngs)) / 2
    const cy = (Math.max(...lats) + Math.min(...lats)) / 2
    const project = (point) => ({
      x: W / 2 + (point.lng - cx) * scale,
      y: H / 2 - (point.lat - cy) * scale,
    })
    return {
      hotelPoint: project(hotel),
      stops: uniqueStops.map((s) => ({ ...s, ...project(s.coords) })),
      kmPerPx: 111 / scale,
    }
  }, [hotel, uniqueStops])

  if (!geometry) return null

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-line bg-[#efe9db]">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Map of distances from ${hotel.name} to planned stops`}>
          <defs>
            <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(60,87,71,0.10)" strokeWidth="1" />
            </pattern>
            <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.16" />
            </filter>
          </defs>
          <rect width={W} height={H} fill="#efe9db" />
          <rect width={W} height={H} fill="url(#grid)" />

          {geometry.stops.map((stop) => (
            <line
              key={`line-${stop.title}`}
              x1={geometry.hotelPoint.x}
              y1={geometry.hotelPoint.y}
              x2={stop.x}
              y2={stop.y}
              stroke={DAY_COLORS[(stop.day - 1) % DAY_COLORS.length]}
              strokeWidth="1.2"
              strokeDasharray="3 4"
              opacity="0.55"
            />
          ))}

          {geometry.stops.map((stop, index) => {
            const color = DAY_COLORS[(stop.day - 1) % DAY_COLORS.length]
            return (
              <g key={`poi-${stop.title}`}>
                <title>{`${stop.title} (day ${stop.day})`}</title>
                <circle cx={stop.x} cy={stop.y} r="10" fill="#fffdf8" stroke={color} strokeWidth="2" filter="url(#soft)" />
                <text x={stop.x} y={stop.y + 3.4} textAnchor="middle" fontSize="9" fill={color} fontWeight="700">
                  {index + 1}
                </text>
              </g>
            )
          })}

          <g>
            <circle cx={geometry.hotelPoint.x} cy={geometry.hotelPoint.y} r="16" fill="#1f1d18" filter="url(#soft)" />
            <text x={geometry.hotelPoint.x} y={geometry.hotelPoint.y + 4.5} textAnchor="middle" fontSize="12" fill="#f7f2e8">
              ✦
            </text>
            <text
              x={geometry.hotelPoint.x}
              y={geometry.hotelPoint.y - 24}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#1f1d18"
            >
              {hotel.name.length > 24 ? `${hotel.name.slice(0, 22)}…` : hotel.name}
            </text>
          </g>

          <g opacity="0.7">
            <line x1="16" y1={H - 16} x2={16 + 60 * geometry.kmPerPx} y2={H - 16} stroke="#4b463c" strokeWidth="2" />
            <text x="16" y={H - 22} fontSize="9" fill="#4b463c">
              ≈ 1 km
            </text>
          </g>
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-ink" /> Hotel base
        </span>
        <span>Dashed lines = distance from the hotel to each stop</span>
      </div>

      <div className="mt-3 max-h-40 overflow-auto rounded-xl border border-line/70 bg-cream/50 p-3">
        <ol className="grid gap-1 sm:grid-cols-2">
          {geometry.stops.map((stop, index) => (
            <li key={`legend-${stop.title}`} className="flex items-start gap-2 text-[11px]">
              <span
                className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full text-[9px] font-bold text-white"
                style={{ backgroundColor: DAY_COLORS[(stop.day - 1) % DAY_COLORS.length] }}
              >
                {index + 1}
              </span>
              <span className="text-muted">
                <span className="text-ink">{stop.title}</span> · day {stop.day}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-2 text-[10px] leading-snug text-muted">
        Illustrative offline map. Coordinates are real, the drawing is schematic. Distances use the haversine
        formula plus a city travel-time model.
      </p>
    </div>
  )
}
