import { money } from './geo.js'

/**
 * Deterministic, offline "AI" notes.
 * These read like an analyst's summary, and are replaced by Gemini when a key is set.
 */
export function offlineNotes({ query, destination, selectedHotel, itinerary, transport, budgetTotal }) {
  const recOutbound = transport.outbound.find((o) => o.id === transport.recommended.outbound)
  const first = itinerary[0]
  const last = itinerary[itinerary.length - 1]
  const nearest = selectedHotel.proximity.items.slice(0, 3).map((i) => i.name)

  return {
    summary: `${query.days} days in ${destination.name} for ${query.groupSize} ${
      query.groupSize === 1 ? 'traveller' : 'travellers'
    }. The route keeps you within ${selectedHotel.proximity.avgKm} km of the hotel on average, so most days need only short rides. ${
      budgetTotal <= query.budget
        ? `The plan lands about ${money(query.budget - budgetTotal)} under your ${money(query.budget)} budget.`
        : `The plan runs about ${money(budgetTotal - query.budget)} over your ${money(query.budget)} budget. Swap the hotel or take the train to close the gap.`
    }`,
    hotelReason: `${selectedHotel.name} scores ${selectedHotel.proximity.score}/100 on the Sightseeing Proximity Index. Its average run to the ${
      selectedHotel.proximity.count
    } planned stops is ${selectedHotel.proximity.avgKm} km (${selectedHotel.proximity.avgMinutes} min). Closest stops: ${nearest.join(', ')}. Stay total for ${
      itinerary.length - 1
    } nights is ${money(selectedHotel.stayTotal)} for ${Math.ceil(query.groupSize / 2)} room(s).`,
    transportReason: `${recOutbound.mode === 'train' ? 'Rail' : 'Air'} wins on value: ${
      recOutbound.carrier
    } ${recOutbound.code} departs ${recOutbound.fromCity} at ${recOutbound.departTime} and reaches ${recOutbound.toCity} at ${recOutbound.arriveTime}. Economy fare is ${money(
      recOutbound.price,
    )} per person. Short domestic routes often make trains cheaper and almost as quick door to door.`,
    budgetTip:
      first && last
        ? `Book the ${first.stops.find((s) => s.type === 'sight')?.title || 'first fort'} slot early on day 1. Keep day ${last.day} light: the ${last.stops.find((s) => s.type === 'market')?.title || 'market'} visit fits before your transfer.`
        : 'Keep the last afternoon free for the transfer.',
    dayNotes: Object.fromEntries(
      itinerary.map((day) => [
        day.day,
        `${day.headline}. Estimated day cost ${money(day.totals.total)} including rides.`,
      ]),
    ),
  }
}

/**
 * Optional Gemini enrichment.
 * The agent roles and instructions are ported from the original CrewAI project
 * (integrations/gemini-crewai-travelplanner) into one compact prompt.
 */
export async function enrichWithGemini(plan) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash'

  const { query, destination, hotels, itinerary, transport, budget } = plan
  const brief = {
    destination: destination.name,
    dates: `${query.startDate} to ${query.endDate}`,
    days: query.days,
    travellers: query.groupSize,
    budget: budget.limit,
    preferences: query.preferenceLabels,
    recommendedHotel: hotels.find((h) => h.recommended)?.name,
    hotelScores: hotels.map((h) => ({ name: h.name, score: h.proximity.score, avgKm: h.proximity.avgKm, price: h.price })),
    recommendedTransport: transport.recommended,
    transport: [...transport.outbound, ...transport.return].map((t) => ({
      mode: t.mode,
      carrier: t.carrier,
      code: t.code,
      price: t.price,
      durationMin: t.durationMin,
    })),
    daysSummary: itinerary.map((d) => ({ day: d.day, headline: d.headline, cost: d.totals.total })),
    estimatedTotal: budget.total,
  }

  const systemPrompt = `You are a flight analyst, hotel proximity analyst and travel planner in one.
Use only the data given. Be concise, practical and specific. Do not invent bookings.
Return strict JSON with these keys: summary (2 sentences), hotelReason (2 sentences about distance and value),
transportReason (2 sentences comparing mode, fare and duration), budgetTip (1 sentence), dayNotes (object keyed by day number, 1 sentence each).`

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: JSON.stringify(brief) }] }],
          generationConfig: { temperature: 0.4, responseMimeType: 'application/json' },
        }),
      },
    )
    if (!response.ok) return null
    const data = await response.json()
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || ''
    const start = text.indexOf('{')
    const end = text.lastIndexOf('}')
    if (start === -1 || end === -1) return null
    const parsed = JSON.parse(text.slice(start, end + 1))
    return {
      source: 'gemini',
      model,
      summary: parsed.summary || plan.ai.summary,
      hotelReason: parsed.hotelReason || plan.ai.hotelReason,
      transportReason: parsed.transportReason || plan.ai.transportReason,
      budgetTip: parsed.budgetTip || plan.ai.budgetTip,
      dayNotes: parsed.dayNotes && typeof parsed.dayNotes === 'object' ? parsed.dayNotes : plan.ai.dayNotes,
    }
  } catch {
    return null
  }
}
