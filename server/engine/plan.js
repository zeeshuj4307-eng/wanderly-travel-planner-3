import { genericDestination, findDestination } from '../data/destinations.js'
import { parseTripPrompt } from './parse.js'
import { addDays, hashString, proximityMetrics, roundTo } from './geo.js'
import { buildItinerary, sightSlots } from './itinerary.js'
import { buildTransport } from './transport.js'
import { offlineNotes } from './ai.js'

function nearestOrder(items, start) {
  const remaining = [...items]
  const ordered = []
  let cursor = start
  while (remaining.length) {
    remaining.sort(
      (a, b) =>
        (a.lat - cursor.lat) ** 2 + (a.lng - cursor.lng) ** 2 -
        ((b.lat - cursor.lat) ** 2 + (b.lng - cursor.lng) ** 2),
    )
    const next = remaining.shift()
    ordered.push(next)
    cursor = { lat: next.lat, lng: next.lng }
  }
  return ordered
}

function pickAttractions(destination, days, preferences) {
  const slots = sightSlots(days).reduce((a, b) => a + b, 0)
  const scored = destination.attractions
    .map((attraction) => ({
      attraction,
      overlap: attraction.tags.filter((tag) => preferences.includes(tag)).length,
    }))
    .sort((a, b) => b.overlap - a.overlap)
  const chosen = scored.slice(0, Math.min(slots, scored.length)).map((s) => s.attraction)
  return nearestOrder(chosen, destination.center)
}

function mockWeather(destination, startDate, days) {
  const beach = destination.tags.includes('beach')
  const mountain = destination.tags.includes('mountains')
  const profiles = beach
    ? [
        { condition: 'Sunny', tempC: 32, advisory: 'Strong UV after 11:00. Carry water and a hat.' },
        { condition: 'Partly cloudy', tempC: 30, advisory: 'Good beach weather. A short evening shower is possible.' },
        { condition: 'Humid', tempC: 31, advisory: 'High humidity. Plan a shaded lunch break.' },
      ]
    : mountain
      ? [
          { condition: 'Clear', tempC: 18, advisory: 'Cold after sunset. Carry a fleece.' },
          { condition: 'Light rain', tempC: 15, advisory: 'Trails may be slippery. Keep a flexible afternoon.' },
          { condition: 'Sunny', tempC: 20, advisory: 'Best light for valley views before 10:00.' },
        ]
      : [
          { condition: 'Clear', tempC: 28, advisory: 'Comfortable sightseeing weather. Start forts early.' },
          { condition: 'Hazy sun', tempC: 26, advisory: 'Light haze in the afternoon. Museums are a good indoor break.' },
          { condition: 'Breezy', tempC: 25, advisory: 'Pleasant evening. Good for a market walk.' },
        ]
  return Array.from({ length: days }, (_, i) => {
    const p = profiles[hashString(destination.id + i) % profiles.length]
    return { date: addDays(startDate, i), ...p }
  })
}

export function createPlan(prompt) {
  const query = parseTripPrompt(prompt)
  const known = findDestination(query.destinationLabel)
  const destination = known || genericDestination(query.destinationLabel)
  const attractions = pickAttractions(destination, query.days, query.preferences)
  const rooms = Math.ceil(query.groupSize / 2)
  const nights = query.nights

  // === PROXIMITY ENGINE: score every hotel against planned sights, food and markets ===
  const poiPool = [...attractions, ...destination.restaurants, ...destination.markets]
  const scoredHotels = destination.hotels
    .map((hotel) => ({
      ...hotel,
      stayTotal: hotel.price * rooms * nights,
      proximity: proximityMetrics(hotel, poiPool),
    }))
    .sort((a, b) => b.proximity.score - a.proximity.score)
    .slice(0, 4)

  // Auto-pick the top proximity hotel. Alternatives stay visible with a budget warning.
  const selectedHotelId = scoredHotels[0].id

  const transport = buildTransport({ origin: query.origin, destination, query })

  const recOutboundLeg = transport.outbound.find((o) => o.id === transport.recommended.outbound)
  const recReturnLeg = transport.return.find((o) => o.id === transport.recommended.return)
  const itinerary = buildItinerary({
    destination,
    attractions,
    days: query.days,
    startDate: query.startDate,
    groupSize: query.groupSize,
    hotel: scoredHotels.find((h) => h.id === selectedHotelId) || scoredHotels[0],
    arrivalTime: recOutboundLeg.arriveTime,
    returnDepartTime: recReturnLeg.departTime,
  })

  // Re-score the shortlist against the actual itinerary stops, as promised in the UI.
  const planPois = []
  const seen = new Set()
  for (const day of itinerary.days) {
    for (const s of day.stops) {
      if (!s.coords || !['sight', 'food', 'market'].includes(s.type)) continue
      const key = `${s.title}-${s.coords.lat}`
      if (seen.has(key)) continue
      seen.add(key)
      planPois.push({ name: s.title, lat: s.coords.lat, lng: s.coords.lng })
    }
  }

  const hotels = scoredHotels
    .map((hotel) => ({ ...hotel, proximity: proximityMetrics(hotel, planPois) }))
    .sort((a, b) => b.proximity.score - a.proximity.score)
    .map((hotel, index) => ({
      ...hotel,
      rank: index + 1,
      recommended: hotel.id === selectedHotelId,
      withinBudget: hotel.stayTotal <= query.budget * 0.5,
    }))

  const selectedHotel = hotels.find((h) => h.id === selectedHotelId) || hotels[0]
  const recOutbound = transport.outbound.find((o) => o.id === transport.recommended.outbound)
  const recReturn = transport.return.find((o) => o.id === transport.recommended.return)
  const transportTotal = (recOutbound.price + recReturn.price) * query.groupSize
  const stayTotal = selectedHotel.price * rooms * nights
  const taxes = roundTo((transportTotal + stayTotal) * 0.05, 50)
  const total = transportTotal + stayTotal + itinerary.totals.food + itinerary.totals.entry + itinerary.totals.transit + taxes
  const perPerson = Math.round(total / query.groupSize)
  const percent = Math.round((total / query.budget) * 100)

  const plan = {
    id: `WND-${hashString(prompt + query.startDate).toString(36).toUpperCase().slice(0, 6)}`,
    createdAt: new Date().toISOString(),
    query: {
      ...query,
      origin: {
        code: query.origin.code,
        city: query.origin.city,
        airport: query.origin.airport,
        station: query.origin.station,
      },
    },
    destination: {
      id: destination.id,
      name: destination.name,
      state: destination.state,
      summary: destination.summary,
      tags: destination.tags,
      localTip: destination.localTip,
      generic: Boolean(destination.generic),
      gateway: destination.gateway,
      center: destination.center,
    },
    hotels,
    selectedHotelId: selectedHotel.id,
    rooms,
    nights,
    transport,
    itinerary: itinerary.days,
    itineraryTotals: itinerary.totals,
    alternatives: destination.attractions
      .filter((a) => a.indoor)
      .map((a) => ({
        id: a.id,
        name: a.name,
        area: a.area,
        fee: a.fee,
        durationMin: a.durationMin,
        indoor: a.indoor,
        crowd: a.crowd,
        note: a.note,
        tags: a.tags,
        lat: a.lat,
        lng: a.lng,
      })),
    weather: mockWeather(destination, query.startDate, query.days),
    budget: {
      currency: 'INR',
      estimate: { transport: transportTotal, stay: stayTotal, food: itinerary.totals.food, sights: itinerary.totals.entry, localTransit: itinerary.totals.transit, taxes },
      total,
      perPerson,
      limit: query.budget,
      remaining: query.budget - total,
      percent,
      fit: percent <= 100 ? 'under' : percent <= 110 ? 'tight' : 'over',
      rooms,
      nights,
    },
    ai: {
      source: 'offline',
      model: null,
      ...offlineNotes({
        query,
        destination,
        hotels,
        selectedHotel,
        itinerary: itinerary.days,
        transport,
        budgetTotal: total,
      }),
    },
  }

  return plan
}
