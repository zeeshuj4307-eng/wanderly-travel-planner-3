import { addDays, estimateTransit, formatDate, minutesLabel } from './geo.js'

const DAY_LABELS = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7', 'Day 8', 'Day 9', 'Day 10']

export function sightSlots(days) {
  return Array.from({ length: days }, (_, i) => {
    if (days <= 2) return 1
    if (i === 0 || i === days - 1) return 1
    return 2
  })
}

const toMin = (time = '00:00') => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

const toTime = (minutes) => {
  const total = ((minutes % 1440) + 1440) % 1440
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function nearest(list, point, usedIds) {
  const pool = list.filter((item) => !usedIds.has(item.id))
  const candidates = pool.length ? pool : list
  return [...candidates].sort((a, b) => {
    const da = (a.lat - point.lat) ** 2 + (a.lng - point.lng) ** 2
    const db = (b.lat - point.lat) ** 2 + (b.lng - point.lng) ** 2
    return da - db
  })[0]
}

function stop(type, time, title, extra = {}) {
  return {
    type,
    time,
    title,
    subtitle: '',
    note: '',
    durationMin: 0,
    cost: 0,
    coords: null,
    ...extra,
  }
}

function mealStop(restaurant, time, groupSize, costFactor) {
  const mealLabel = restaurant.meal === 'breakfast' ? 'Breakfast' : restaurant.meal === 'lunch' ? 'Lunch' : 'Dinner'
  return stop('food', time, restaurant.name, {
    subtitle: `${mealLabel} · ${restaurant.area}`,
    note: restaurant.note,
    dish: restaurant.specialty,
    durationMin: 60,
    cost: Math.round(restaurant.price * costFactor) * groupSize,
    coords: { lat: restaurant.lat, lng: restaurant.lng },
    meta: { meal: restaurant.meal, veg: restaurant.veg },
  })
}

function sightStop(attraction, time, groupSize) {
  return stop('sight', time, attraction.name, {
    subtitle: `${attraction.area} · ${minutesLabel(attraction.durationMin)}`,
    note: attraction.note,
    durationMin: attraction.durationMin,
    cost: attraction.fee * groupSize,
    coords: { lat: attraction.lat, lng: attraction.lng },
    meta: {
      indoor: attraction.indoor,
      crowd: attraction.crowd,
      tags: attraction.tags,
      fee: attraction.fee,
      id: attraction.id,
    },
  })
}

function marketStop(market, time) {
  return stop('market', time, market.name, {
    subtitle: `Open ${market.timing}`,
    note: market.note,
    buy: market.buy,
    durationMin: 60,
    cost: 0,
    coords: { lat: market.lat, lng: market.lng },
    meta: { id: market.id },
  })
}

function transitBetween(from, to, time, groupSize) {
  const t = estimateTransit(from, { lat: to.lat, lng: to.lng }, groupSize)
  return stop('transit', '', `${t.mode} to ${to.name}`, {
    subtitle: `${minutesLabel(t.minutes)} · ${t.km} km`,
    durationMin: t.minutes,
    cost: t.cost,
    beforeTime: time,
    meta: { mode: t.mode, km: t.km },
  })
}

function arrivalTransfer(destination, hotel, groupSize, arrivalTime) {
  const gateway = destination.gateway
  const t = estimateTransit(gateway, hotel, groupSize)
  return stop('transit', arrivalTime, `Arrive in ${destination.name} and check in`, {
    subtitle: `Airport or station transfer · ${minutesLabel(t.minutes)} · ${t.km} km · drop bags at the hotel`,
    durationMin: t.minutes,
    cost: t.cost,
    meta: { mode: t.mode, km: t.km, isTransfer: true },
  })
}

function lastDaySchedule(leaveMinutes) {
  if (leaveMinutes >= 15 * 60) {
    return { breakfast: '08:30', sight: '10:00', lunch: '12:30', market: '14:00' }
  }
  if (leaveMinutes >= 13 * 60) {
    return { breakfast: '07:00', sight: '08:00', lunch: '11:00', market: '11:45' }
  }
  return { breakfast: '06:15', sight: '07:00', lunch: null, market: '08:30' }
}

function fallbackWalk(destination, hotel, dayIndex) {
  return {
    id: `walk-${dayIndex}`,
    name: `${destination.name} neighbourhood walk`,
    area: 'Local area',
    lat: hotel.lat + 0.004,
    lng: hotel.lng + 0.004,
    fee: 0,
    durationMin: 60,
    tags: ['nature'],
    indoor: false,
    crowd: 'low',
    note: 'A slow walk with no entry fee. Ask the hotel desk for the quietest lane.',
  }
}

/**
 * Builds time slots that agree with the recommended arrival and return legs.
 * Day 1 starts at the arrival time. The last day works backwards from the return departure.
 */
export function buildItinerary({
  destination,
  attractions,
  days,
  startDate,
  groupSize,
  hotel,
  arrivalTime = '09:00',
  returnDepartTime = '18:00',
}) {
  const usedRestaurants = new Set()
  const usedMarkets = new Set()
  const queue = [...attractions]
  const dayItineraries = []
  const hotelPoint = { lat: hotel.lat, lng: hotel.lng }

  for (let d = 0; d < days; d += 1) {
    const date = addDays(startDate, d)
    const isFirst = d === 0
    const isLast = d === days - 1 && days > 1
    const sightCount = days <= 2 ? 1 : isFirst || isLast ? 1 : 2
    const stops = []
    let cursor = hotelPoint

    const breakfastPick = nearest(
      destination.restaurants.filter((r) => r.meal === 'breakfast'),
      cursor,
      usedRestaurants,
    )

    if (isFirst) {
      stops.push(arrivalTransfer(destination, hotelPoint, groupSize, arrivalTime))
      cursor = hotelPoint
    }

    if (isLast) {
      const transfer = estimateTransit(hotelPoint, destination.gateway, groupSize)
      const leaveMinutes = Math.max(6 * 60, toMin(returnDepartTime) - transfer.minutes - 90)
      const schedule = lastDaySchedule(leaveMinutes)
      const daySights = queue.splice(0, Math.min(sightCount, queue.length))
      const sight = daySights[0] || fallbackWalk(destination, hotelPoint, d)

      usedRestaurants.add(breakfastPick.id)
      stops.push(mealStop(breakfastPick, schedule.breakfast, groupSize, destination.costFactor))
      cursor = { lat: breakfastPick.lat, lng: breakfastPick.lng }

      stops.push(transitBetween(cursor, sight, schedule.sight, groupSize))
      stops.push(sightStop(sight, schedule.sight, groupSize))
      cursor = { lat: sight.lat, lng: sight.lng }

      if (schedule.lunch) {
        const lunchPick = nearest(
          destination.restaurants.filter((r) => r.meal === 'lunch'),
          cursor,
          usedRestaurants,
        )
        usedRestaurants.add(lunchPick.id)
        stops.push(transitBetween(cursor, lunchPick, schedule.lunch, groupSize))
        stops.push(mealStop(lunchPick, schedule.lunch, groupSize, destination.costFactor))
        cursor = { lat: lunchPick.lat, lng: lunchPick.lng }
      }

      const market = nearest(destination.markets, cursor, usedMarkets)
      usedMarkets.add(market.id)
      stops.push(transitBetween(cursor, market, schedule.market, groupSize))
      stops.push(marketStop(market, schedule.market))

      stops.push(
        stop('departure', toTime(leaveMinutes), `Check out and head to ${destination.gateway.station || 'the station'}`, {
          subtitle: `${transfer.mode} · ${minutesLabel(transfer.minutes)} · leave time for a 90 min buffer`,
          durationMin: transfer.minutes,
          cost: transfer.cost,
          meta: { isTransfer: true, mode: transfer.mode, km: transfer.km },
        }),
      )

      const totals = summariseStops(stops)
      dayItineraries.push({
        day: d + 1,
        label: DAY_LABELS[d] || `Day ${d + 1}`,
        date,
        dateLabel: formatDate(date),
        headline: `${sight.name} and ${market.name} before the return`,
        stops,
        totals,
        area: sight.area,
      })
      continue
    }

    const earlyArrival = !isFirst || toMin(arrivalTime) <= 9 * 60
    if (!isFirst || earlyArrival) {
      usedRestaurants.add(breakfastPick.id)
      stops.push(mealStop(breakfastPick, isFirst ? '09:30' : '08:30', groupSize, destination.costFactor))
      cursor = { lat: breakfastPick.lat, lng: breakfastPick.lng }
    }

    const daySights = queue.splice(0, Math.min(sightCount, queue.length))
    const firstSightTime = isFirst ? (earlyArrival ? '11:00' : '12:30') : '10:00'
    if (daySights[0]) {
      stops.push(transitBetween(cursor, daySights[0], firstSightTime, groupSize))
      stops.push(sightStop(daySights[0], firstSightTime, groupSize))
      cursor = { lat: daySights[0].lat, lng: daySights[0].lng }
    }

    const lunchPick = nearest(
      destination.restaurants.filter((r) => r.meal === 'lunch'),
      cursor,
      usedRestaurants,
    )
    usedRestaurants.add(lunchPick.id)
    const lunchTime = isFirst ? (earlyArrival ? '13:30' : '14:30') : '13:00'
    stops.push(transitBetween(cursor, lunchPick, lunchTime, groupSize))
    stops.push(mealStop(lunchPick, lunchTime, groupSize, destination.costFactor))
    cursor = { lat: lunchPick.lat, lng: lunchPick.lng }

    if (daySights[1]) {
      stops.push(transitBetween(cursor, daySights[1], '15:30', groupSize))
      stops.push(sightStop(daySights[1], '15:30', groupSize))
      cursor = { lat: daySights[1].lat, lng: daySights[1].lng }
    } else if (queue.length === 0 && !daySights.length) {
      const walk = fallbackWalk(destination, hotelPoint, d)
      stops.push(transitBetween(cursor, walk, '15:30', groupSize))
      stops.push(sightStop(walk, '15:30', groupSize))
      cursor = { lat: walk.lat, lng: walk.lng }
    }

    const market = nearest(destination.markets, cursor, usedMarkets)
    usedMarkets.add(market.id)
    const marketTime = isFirst ? '16:30' : '17:30'
    stops.push(transitBetween(cursor, market, marketTime, groupSize))
    stops.push(marketStop(market, marketTime))
    cursor = { lat: market.lat, lng: market.lng }

    const dinnerPick = nearest(
      destination.restaurants.filter((r) => r.meal === 'dinner'),
      cursor,
      usedRestaurants,
    )
    usedRestaurants.add(dinnerPick.id)
    stops.push(transitBetween(cursor, dinnerPick, '19:30', groupSize))
    stops.push(mealStop(dinnerPick, '19:30', groupSize, destination.costFactor))

    const totals = summariseStops(stops)
    dayItineraries.push({
      day: d + 1,
      label: DAY_LABELS[d] || `Day ${d + 1}`,
      date,
      dateLabel: formatDate(date),
      headline: isFirst
        ? `Arrival, ${daySights[0]?.name || 'a slow start'} and ${market.name}`
        : `${daySights[0]?.name || 'Local walk'} → ${daySights[1]?.name ? `${daySights[1].name} → ` : ''}${market.name}`,
      stops,
      totals,
      area: [...new Set(daySights.map((s) => s.area).concat([market.name]))].join(' · '),
    })
  }

  return {
    days: dayItineraries,
    totals: dayItineraries.reduce(
      (sum, day) => ({
        entry: sum.entry + day.totals.entry,
        food: sum.food + day.totals.food,
        transit: sum.transit + day.totals.transit,
        total: sum.total + day.totals.total,
        transitMinutes: sum.transitMinutes + day.totals.transitMinutes,
      }),
      { entry: 0, food: 0, transit: 0, total: 0, transitMinutes: 0 },
    ),
  }
}

function summariseStops(stops) {
  let entry = 0
  let food = 0
  let transit = 0
  let transitMinutes = 0
  for (const s of stops) {
    if (s.type === 'sight') entry += s.cost
    if (s.type === 'food') food += s.cost
    if (s.type === 'transit' || s.type === 'departure') {
      transit += s.cost
      transitMinutes += s.durationMin
    }
  }
  return { entry, food, transit, total: entry + food + transit, transitMinutes }
}

/** Rebuilds transit legs and totals after the re-routing hook swaps a stop. */
export function recomputeDay(day, groupSize) {
  // Keep arrival/departure transfers; rebuild only the point-to-point legs.
  const sequence = day.stops.filter((s) => s.type !== 'transit' || s.meta?.isTransfer)
  const rebuilt = []
  let cursor = null
  for (const s of sequence) {
    if (s.type === 'departure') {
      rebuilt.push(s)
      continue
    }
    if (!s.coords) {
      rebuilt.push(s)
      continue
    }
    if (cursor) {
      const t = estimateTransit(cursor, s.coords, groupSize)
      rebuilt.push(
        stop('transit', '', `${t.mode} to ${s.title}`, {
          subtitle: `${minutesLabel(t.minutes)} · ${t.km} km`,
          durationMin: t.minutes,
          cost: t.cost,
          meta: { mode: t.mode, km: t.km },
        }),
      )
    }
    rebuilt.push(s)
    cursor = s.coords
  }
  day.stops = rebuilt
  day.totals = summariseStops(rebuilt)
  return day
}
