import { recomputeDay } from './itinerary.js'
import { ApiError } from './parse.js'
import { roundTo } from './geo.js'

const MODES = {
  rain: {
    label: 'Rain plan',
    description: 'Outdoor sights swap to indoor alternatives. Times stay the same.',
  },
  crowd: {
    label: 'Low-crowd plan',
    description: 'Popular stops move to opening hour or late afternoon windows.',
  },
}

/**
 * === DIFFERENTIATOR HOOK ===
 * Dynamic weather/crowd re-routing lives in this one pure function.
 * Replace the rules below with a live weather or crowd feed without touching the planner.
 */
export function reroutePlan(plan, mode) {
  if (!MODES[mode]) throw new ApiError(400, 'Unknown re-route mode. Use "rain" or "crowd".')

  const updated = structuredClone(plan)
  const changes = []
  const usedIds = new Set()
  updated.itinerary.forEach((day) =>
    day.stops.forEach((s) => {
      if (s.meta?.id) usedIds.add(s.meta.id)
    }),
  )

  if (mode === 'rain') {
    const spare = updated.alternatives.filter((a) => !usedIds.has(a.id))
    for (const day of updated.itinerary) {
      for (const stop of day.stops) {
        if (stop.type !== 'sight' || stop.meta?.indoor) continue
        const alternative = spare.shift()
        if (alternative) {
          usedIds.add(alternative.id)
          changes.push({
            day: day.day,
            from: stop.title,
            to: alternative.name,
            reason: `${stop.title} is outdoors. ${alternative.name} is indoors and close to the same area.`,
          })
          stop.title = alternative.name
          stop.subtitle = `${alternative.area} · ${alternative.durationMin} min · indoor`
          stop.note = `Rain alternative: ${alternative.note}`
          stop.durationMin = alternative.durationMin
          stop.cost = alternative.fee * updated.query.groupSize
          stop.coords = { lat: alternative.lat, lng: alternative.lng }
          stop.meta = { ...stop.meta, indoor: true, id: alternative.id, fee: alternative.fee, rerouted: 'rain' }
        } else {
          stop.note = `Rain may interrupt this stop. Carry a poncho and keep the visit short. ${stop.note || ''}`.trim()
          stop.meta = { ...stop.meta, rerouted: 'rain' }
          changes.push({
            day: day.day,
            from: stop.title,
            to: 'No indoor swap left',
            reason: 'All indoor alternatives are already in the plan. Keep a flexible window.',
          })
        }
      }
      day.headline = `Rain plan · ${day.headline}`
    }
  }

  if (mode === 'crowd') {
    for (const day of updated.itinerary) {
      const sights = day.stops.filter((s) => s.type === 'sight')
      sights.forEach((stop, index) => {
        const busy = stop.meta?.crowd === 'high'
        if (!busy && index > 0) return
        const newTime = index === 0 ? '07:45' : '15:45'
        changes.push({
          day: day.day,
          from: `${stop.title} at ${stop.time || 'its slot'}`,
          to: `${stop.title} at ${newTime}`,
          reason:
            'Guides and tour buses arrive after 09:30. An early or late slot cuts the queue.',
        })
        stop.time = newTime
        stop.note = `Low-crowd window. ${stop.note || ''}`.trim()
        stop.meta = { ...stop.meta, rerouted: 'crowd' }
      })
      const food = day.stops.find((s) => s.type === 'food' && s.meta?.meal === 'lunch')
      if (food) {
        food.note = `Ask for a table before 13:00 to avoid the peak. ${food.note || ''}`.trim()
      }
      day.headline = `Quiet-hours plan · ${day.headline}`
    }
  }

  for (const day of updated.itinerary) recomputeDay(day, updated.query.groupSize)

  const entry = updated.itinerary.reduce((sum, d) => sum + d.totals.entry, 0)
  const food = updated.itinerary.reduce((sum, d) => sum + d.totals.food, 0)
  const transit = updated.itinerary.reduce((sum, d) => sum + d.totals.transit, 0)
  updated.itineraryTotals = {
    entry,
    food,
    transit,
    total: entry + food + transit,
    transitMinutes: updated.itinerary.reduce((sum, d) => sum + d.totals.transitMinutes, 0),
  }

  const stay = updated.budget.estimate.stay
  const transportCost = updated.budget.estimate.transport
  const taxes = roundTo((stay + transportCost) * 0.05, 50)
  const total = transportCost + stay + food + entry + transit + taxes
  updated.budget = {
    ...updated.budget,
    estimate: { ...updated.budget.estimate, food, sights: entry, localTransit: transit, taxes },
    total,
    perPerson: Math.round(total / updated.query.groupSize),
    remaining: updated.budget.limit - total,
    percent: Math.round((total / updated.budget.limit) * 100),
    fit: total <= updated.budget.limit ? 'under' : total <= updated.budget.limit * 1.1 ? 'tight' : 'over',
  }
  updated.reroute = {
    mode,
    label: MODES[mode].label,
    description: MODES[mode].description,
    appliedAt: new Date().toISOString(),
    changes,
  }
  updated.ai = {
    ...updated.ai,
    summary: `Re-planned for ${mode === 'rain' ? 'rain' : 'crowds'}. ${changes.length} change${changes.length === 1 ? '' : 's'} across ${updated.itinerary.length} days.`,
  }
  return updated
}
