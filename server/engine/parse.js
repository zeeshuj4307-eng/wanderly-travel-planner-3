import { DESTINATIONS, PREFERENCE_TAGS, findDestination, findOrigin } from '../data/destinations.js'
import { addDays } from './geo.js'

const STOPWORDS = new Set([
  'under', 'below', 'budget', 'for', 'with', 'and', 'from', 'on', 'in', 'at', 'to', 'the',
  'days', 'day', 'nights', 'night', 'trip', 'tour', 'travel', 'travelling', 'traveling',
  'people', 'person', 'persons', 'pax', 'adults', 'kids', 'children', 'travellers',
  'travelers', 'friends', 'family', 'guests', 'us', 'we', 'our', 'my', 'a', 'an', 'around',
  'near', 'via', 'by', 'per', 'including', 'plus', 'next', 'this', 'week', 'weekend',
  'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september',
  'october', 'november', 'december', 'lakh', 'lac', 'k', 'rupees', 'rs', 'inr',
])

const PREF_LABELS = {
  heritage: 'Heritage & forts',
  food: 'Street food & local dishes',
  markets: 'Markets & shopping',
  beach: 'Beaches',
  mountains: 'Mountains',
  adventure: 'Adventure',
  temples: 'Temples',
  nightlife: 'Nightlife',
  nature: 'Nature',
  art: 'Arts & crafts',
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function extractDestination(prompt) {
  const known = DESTINATIONS.map((d) => {
    const hit = d.aliases.find((alias) => new RegExp(`\\b${escapeRegex(alias)}\\b`, 'i').test(prompt))
    if (!hit) return null
    return { name: d.name, index: prompt.toLowerCase().indexOf(hit), known: true }
  })
    .filter(Boolean)
    .sort((a, b) => a.index - b.index)[0]
  if (known) return known.name

  const match = prompt.match(/\b(?:to|in|visit|around|explore)\s+([a-zA-Z][a-zA-Z\s'’-]{1,40})/i)
  if (!match) return null
  const words = []
  for (const rawWord of match[1].trim().split(/\s+/)) {
    const word = rawWord.replace(/[^a-zA-Z'’-]/g, '')
    if (!word || STOPWORDS.has(word.toLowerCase())) break
    words.push(word)
    if (words.length === 2) break
  }
  if (!words.length) return null
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
}

function parseBudget(prompt) {
  const patterns = [
    /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*(k|lakh|lacs?)\b/i,
    /(?:under|below|around|budget of|within)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(k|lakh|lacs?)?\b/i,
  ]
  for (const pattern of patterns) {
    const match = prompt.match(pattern)
    if (!match) continue
    let value = Number(match[1].replace(/,/g, ''))
    const unit = (match[2] || '').toLowerCase()
    if (unit === 'k') value *= 1000
    if (unit.startsWith('l')) value *= 100000
    if (Number.isFinite(value) && value >= 1000) return Math.round(value / 500) * 500
  }
  return 45000
}

function parseDays(prompt) {
  const dayMatch = prompt.match(/(\d+)\s*[- ]?\s*days?\b/i)
  if (dayMatch) return clamp(Number(dayMatch[1]), 2, 10)
  const nightMatch = prompt.match(/(\d+)\s*[- ]?\s*nights?\b/i)
  if (nightMatch) return clamp(Number(nightMatch[1]) + 1, 2, 10)
  if (/\bweekend\b/i.test(prompt)) return 3
  if (/\b(a week|one week|7 days)\b/i.test(prompt)) return 7
  return 3
}

function parseGroup(prompt) {
  const plus = prompt.match(/(\d+)\s*(?:adults?)?\s*\+\s*(\d+)\s*(?:kids?|children|child)\b/i)
  if (plus) return clamp(Number(plus[1]) + Number(plus[2]), 1, 12)
  const direct = prompt.match(
    /(\d+)\s*(?:people|persons?|pax|adults?|travell?ers?|friends|guests|of us)\b/i,
  )
  if (direct) return clamp(Number(direct[1]), 1, 12)
  if (/\b(couple|honeymoon|two of us|for two|me and my)\b/i.test(prompt)) return 2
  if (/\b(solo|alone|just me|by myself)\b/i.test(prompt)) return 1
  if (/\bfamily\b/i.test(prompt)) return 4
  return 2
}

function parseOrigin(prompt) {
  const fromMatch = prompt.match(/\bfrom\s+([a-zA-Z\s]{2,30})/i)
  if (fromMatch) {
    const from = findOrigin(fromMatch[1])
    if (from) return from
  }
  for (const code of Object.keys(ORIGIN_NAMES)) {
    if (new RegExp(`\\b${code}\\b`, 'i').test(prompt)) return findOrigin(ORIGIN_NAMES[code])
  }
  return findOrigin('delhi')
}

const ORIGIN_NAMES = {
  DEL: 'delhi', BOM: 'mumbai', BLR: 'bengaluru', MAA: 'chennai', HYD: 'hyderabad',
  CCU: 'kolkata', PNQ: 'pune', AMD: 'ahmedabad', JAI: 'jaipur', GOI: 'goa',
}

function parsePreferences(prompt) {
  const found = Object.entries(PREFERENCE_TAGS)
    .filter(([, keywords]) => keywords.some((keyword) => prompt.toLowerCase().includes(keyword)))
    .map(([tag]) => tag)
  if (!found.length) return ['heritage', 'food', 'markets']
  return found.slice(0, 6)
}

function parseStartDate(prompt, today = new Date()) {
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
  const monthIndex = (token) => months.indexOf(token.slice(0, 3).toLowerCase())

  const dayMonth = prompt.match(
    /\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i,
  )
  const monthDay = prompt.match(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2})(?:st|nd|rd|th)?\b/i,
  )
  const monthOnly = prompt.match(/\b(?:in|during|early|mid|late)\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i)

  const candidate = new Date(today)
  candidate.setHours(0, 0, 0, 0)
  candidate.setDate(candidate.getDate() + 21)

  if (dayMonth) {
    candidate.setMonth(monthIndex(dayMonth[2]), Number(dayMonth[1]))
  } else if (monthDay) {
    candidate.setMonth(monthIndex(monthDay[1]), Number(monthDay[2]))
  } else if (monthOnly) {
    candidate.setMonth(monthIndex(monthOnly[1]), 10)
  }

  const floor = new Date(today)
  floor.setDate(floor.getDate() + 2)
  if (candidate < floor) candidate.setFullYear(candidate.getFullYear() + 1)
  const pad = (n) => String(n).padStart(2, '0')
  return `${candidate.getFullYear()}-${pad(candidate.getMonth() + 1)}-${pad(candidate.getDate())}`
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function parseTripPrompt(prompt) {
  const raw = String(prompt || '').trim()
  if (raw.length < 4) throw new ApiError(400, 'Describe your trip, for example: "3-day trip to Jaipur under ₹25,000".')

  const destinationLabel = extractDestination(raw)
  if (!destinationLabel) {
    throw new ApiError(400, 'I could not find a destination. Add a place, for example "to Jaipur".')
  }

  const known = findDestination(destinationLabel)
  const days = parseDays(raw)
  const startDate = parseStartDate(raw)
  const budget = parseBudget(raw)
  const groupSize = parseGroup(raw)
  const origin = parseOrigin(raw)
  const preferences = parsePreferences(raw)

  return {
    raw,
    destinationLabel: known ? known.name : destinationLabel,
    destinationId: known ? known.id : null,
    known: Boolean(known),
    days,
    nights: days - 1,
    budget,
    groupSize,
    origin,
    preferences,
    preferenceLabels: preferences.map((tag) => PREF_LABELS[tag] || tag),
    startDate,
    endDate: addDays(startDate, days - 1),
    checkOut: addDays(startDate, days - 1),
  }
}
