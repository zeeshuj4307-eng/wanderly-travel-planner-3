import { estimateTransit, formatDate, hashString, roundTo } from './geo.js'

const AIRLINES = [
  { name: 'IndiGo', code: '6E' },
  { name: 'Air India', code: 'AI' },
  { name: 'Akasa Air', code: 'QP' },
  { name: 'SpiceJet', code: 'SG' },
]

const TRAINS = [
  { name: 'Vande Bharat Express', number: '20977', seatClass: 'CC' },
  { name: 'Rajdhani Express', number: '12951', seatClass: '3A' },
  { name: 'Shatabdi Express', number: '12015', seatClass: 'CC' },
  { name: 'Duronto Express', number: '12213', seatClass: 'SL' },
]

function addMinutes(time, minutes) {
  const [h, m] = time.split(':').map(Number)
  const total = h * 60 + m + minutes
  const dayOffset = Math.floor(total / 1440)
  const hh = String(Math.floor((total % 1440) / 60)).padStart(2, '0')
  const mm = String(total % 60).padStart(2, '0')
  return { time: `${hh}:${mm}`, dayOffset }
}

function flightLeg({ id, origin, destination, date, departTime, durationMin, factor, airline, suffix }) {
  const arrival = addMinutes(departTime, durationMin)
  const base = 1500 + durationMin * 9
  const price = roundTo(base * factor, 50)
  const number = 100 + (hashString(id + suffix) % 8900)
  return {
    id,
    mode: 'flight',
    carrier: airline.name,
    code: `${airline.code} ${number}`,
    fromCity: origin.city,
    toCity: destination.city,
    from: origin.airport,
    to: destination.airport,
    fromCode: origin.code,
    toCode: destination.code || '—',
    date,
    dateLabel: formatDate(date),
    departTime,
    arriveTime: arrival.time,
    dayOffset: arrival.dayOffset,
    durationMin,
    price,
    refundable: factor > 1.15,
    seatClass: 'Economy',
    stops: 'Non-stop',
  }
}

function trainLeg({ id, origin, destination, date, departTime, durationMin, factor, train }) {
  const arrival = addMinutes(departTime, durationMin)
  const base = 320 + durationMin * 1.45
  const price = roundTo(base * factor, 10)
  return {
    id,
    mode: 'train',
    carrier: train.name,
    code: train.number,
    fromCity: origin.city,
    toCity: destination.city,
    from: origin.station,
    to: destination.station,
    fromCode: origin.code,
    toCode: (destination.city || 'DST').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase(),
    date,
    dateLabel: formatDate(date),
    departTime,
    arriveTime: arrival.time,
    dayOffset: arrival.dayOffset,
    durationMin,
    price,
    refundable: true,
    seatClass: train.seatClass === 'SL' ? 'Sleeper' : train.seatClass === '3A' ? 'AC 3-tier' : 'AC Chair Car',
    stops: 'As per schedule',
  }
}

/**
 * Build offline transport options in both directions.
 * Prices scale with air/rail duration so short routes favour trains and long routes favour flights.
 */
export function buildTransport({ origin, destination, query }) {
  const gateway = {
    city: destination.name,
    airport: `${destination.name} Airport`,
    station: destination.gateway.station || `${destination.name} Junction`,
    code: destination.gateway.airport || '—',
    lat: destination.gateway.lat,
    lng: destination.gateway.lng,
  }

  const km = estimateTransit(origin, destination.center, 1).km
  const flightMinutes = Math.round(45 + (km / 650) * 60 + 15)
  const trainMinutes = Math.round(45 + (km / 62) * 60)
  const trainAvailable = km < 1400

  const outbound = []
  const returnLegs = []

  const flightTimes = [
    { depart: '06:10', factor: 1.05 },
    { depart: '09:35', factor: 1.28 },
    { depart: '17:20', factor: 1.15 },
  ]
  flightTimes.forEach((slot, i) => {
    outbound.push(
      flightLeg({
        id: `out-flight-${i + 1}`,
        origin,
        destination: gateway,
        date: query.startDate,
        departTime: slot.depart,
        durationMin: flightMinutes,
        factor: slot.factor,
        airline: AIRLINES[i % AIRLINES.length],
        suffix: `${origin.code}${destination.id}out`,
      }),
    )
  })

  const returnTimes = [
    { depart: '10:15', factor: 1.12 },
    { depart: '14:40', factor: 1.3 },
    { depart: '20:05', factor: 1.18 },
  ]
  returnTimes.forEach((slot, i) => {
    returnLegs.push(
      flightLeg({
        id: `ret-flight-${i + 1}`,
        origin: gateway,
        destination: origin,
        date: query.endDate,
        departTime: slot.depart,
        durationMin: flightMinutes,
        factor: slot.factor,
        airline: AIRLINES[(i + 1) % AIRLINES.length],
        suffix: `${origin.code}${destination.id}ret`,
      }),
    )
  })

  if (trainAvailable) {
    const trainSlots = [
      { train: TRAINS[Math.min(1, Math.floor(km / 500))], depart: '22:10', factor: 1, extra: 1 },
      { train: TRAINS[0], depart: '06:00', factor: 1.35, extra: 0 },
    ]
    trainSlots.forEach((slot, i) => {
      outbound.push(
        trainLeg({
          id: `out-train-${i + 1}`,
          origin,
          destination: gateway,
          date: query.startDate,
          departTime: slot.depart,
          durationMin: trainMinutes + slot.extra * 40,
          factor: slot.factor,
          train: slot.train,
        }),
      )
      returnLegs.push(
        trainLeg({
          id: `ret-train-${i + 1}`,
          origin: gateway,
          destination: origin,
          date: query.endDate,
          departTime: i === 0 ? '23:05' : '15:20',
          durationMin: trainMinutes + slot.extra * 40,
          factor: slot.factor,
          train: slot.train,
        }),
      )
    })
  }

  const score = (option) =>
    option.price + option.durationMin * 7 + (option.departTime < '05:30' ? 400 : 0)

  const best = (options) => [...options].sort((a, b) => score(a) - score(b))[0]

  return {
    distanceKm: km,
    outbound,
    return: returnLegs,
    recommended: { outbound: best(outbound).id, return: best(returnLegs).id },
  }
}
