/** Shared geo + money helpers. Pure functions, no I/O. */

export const R_EARTH_KM = 6371

export function haversineKm(a, b) {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R_EARTH_KM * Math.asin(Math.sqrt(h))
}

/**
 * Estimated city transit between two points.
 * Uses a realistic urban speed, a fixed wait/boarding penalty, and per-vehicle fares.
 */
export function estimateTransit(from, to, groupSize = 2) {
  const km = haversineKm(from, to)
  let mode
  let minutes
  let vehicleCost

  if (km <= 1.3) {
    mode = 'Walk'
    minutes = Math.max(4, Math.round(km * 13))
    vehicleCost = 0
  } else if (km <= 6) {
    mode = 'Auto-rickshaw'
    minutes = Math.max(8, Math.round(5 + (km / 16) * 60))
    vehicleCost = Math.max(40, Math.round(km * 18))
  } else {
    mode = 'Cab'
    minutes = Math.max(12, Math.round(6 + (km / 22) * 60))
    vehicleCost = Math.max(120, Math.round(km * 22))
  }

  const vehicles = groupSize > 4 ? 2 : 1
  return {
    mode,
    km: Number(km.toFixed(1)),
    minutes,
    cost: vehicleCost * vehicles,
    vehicles,
  }
}

export function proximityMetrics(anchor, pois) {
  if (!pois.length) {
    return { score: 0, avgKm: 0, avgMinutes: 0, farthestKm: 0, count: 0, items: [] }
  }
  const items = pois.map((poi) => {
    const km = haversineKm(anchor, poi)
    return {
      name: poi.name,
      km: Number(km.toFixed(1)),
      minutes: estimateTransit(anchor, poi, 2).minutes,
    }
  })
  const avgKm = items.reduce((s, i) => s + i.km, 0) / items.length
  const avgMinutes = Math.round(items.reduce((s, i) => s + i.minutes, 0) / items.length)
  const farthestKm = Math.max(...items.map((i) => i.km))
  // Extra penalty for outliers: one far hotel should not look close to everything.
  const score = Math.max(20, Math.min(98, Math.round(100 - avgKm * 8 - Math.max(0, avgKm - 6) * 5)))
  return {
    score,
    avgKm: Number(avgKm.toFixed(1)),
    avgMinutes,
    farthestKm: Number(farthestKm.toFixed(1)),
    count: items.length,
    items: items.sort((a, b) => a.km - b.km),
  }
}

export function hashString(value = '') {
  let h = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h >>> 0)
}

export function roundTo(value, step = 1) {
  return Math.round(value / step) * step
}

export const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`

export function addDays(iso, days) {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function formatDate(iso, opts = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', opts)
}

export function minutesLabel(minutes) {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h}h ${m}m` : `${h}h`
}
