import crypto from 'node:crypto'
import { roundTo } from './geo.js'
import { ApiError } from './parse.js'

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function randomRef(length = 6) {
  let out = ''
  const bytes = crypto.randomBytes(length)
  for (let i = 0; i < length; i += 1) out += REF_ALPHABET[bytes[i] % REF_ALPHABET.length]
  return out
}

function seatsFor(mode, travellers, seed) {
  if (mode === 'flight') {
    const row = 8 + (seed % 21)
    return travellers.map((name, i) => ({
      name,
      seat: `${row}${'ABCDEF'[i % 6]}`,
      detail: 'Economy · window preference requested',
    }))
  }
  const coach = `B${1 + (seed % 6)}`
  const start = 12 + (seed % 60)
  return travellers.map((name, i) => ({
    name,
    seat: `${coach}-${start + i}`,
    detail: `${i % 3 === 0 ? 'Lower' : i % 3 === 1 ? 'Middle' : 'Upper'} berth · carry ID`,
  }))
}

/**
 * Simulated autonomous booking. No payment, no external call, no real ticket.
 * The shape mirrors a real GDS confirmation so the UI can render e-tickets.
 */
export function bookTrip(plan, selection = {}) {
  const groupSize = plan.query.groupSize
  const outbound = plan.transport.outbound.find((o) => o.id === selection.outbound) ||
    plan.transport.outbound.find((o) => o.id === plan.transport.recommended.outbound)
  const inbound = plan.transport.return.find((o) => o.id === selection.return) ||
    plan.transport.return.find((o) => o.id === plan.transport.recommended.return)
  const hotel =
    plan.hotels.find((h) => h.id === selection.hotel) ||
    plan.hotels.find((h) => h.recommended) ||
    plan.hotels[0]

  if (!outbound || !inbound || !hotel) {
    throw new ApiError(400, 'Could not find the selected legs. Generate the plan again.')
  }

  const names =
    Array.isArray(selection.travellers) && selection.travellers.filter(Boolean).length === groupSize
      ? selection.travellers.map((n) => String(n).slice(0, 40))
      : Array.from({ length: groupSize }, (_, i) => `Traveller ${i + 1}`)

  const rooms = Math.ceil(groupSize / 2)
  const nights = plan.nights
  const transportTotal = (outbound.price + inbound.price) * groupSize
  const stayTotal = hotel.price * rooms * nights
  const food = plan.itineraryTotals.food
  const sights = plan.itineraryTotals.entry
  const localTransit = plan.itineraryTotals.transit
  const taxes = roundTo((transportTotal + stayTotal) * 0.05, 50)
  const bookingFee = 199
  const total = transportTotal + stayTotal + food + sights + localTransit + taxes + bookingFee

  const bookingRef = `WND-${randomRef(6)}`
  const transportTickets = [outbound, inbound].map((leg, index) => {
    const reference = leg.mode === 'flight' ? randomRef(6) : String(3000000000 + crypto.randomInt(0, 999999999))
    return {
      kind: 'transport',
      id: leg.id,
      label: index === 0 ? 'Outbound' : 'Return',
      mode: leg.mode,
      carrier: leg.carrier,
      code: leg.code,
      fromCity: leg.fromCity,
      toCity: leg.toCity,
      from: leg.from,
      to: leg.to,
      fromCode: leg.fromCode,
      toCode: leg.toCode,
      date: leg.date,
      dateLabel: leg.dateLabel,
      departTime: leg.departTime,
      arriveTime: leg.arriveTime,
      dayOffset: leg.dayOffset,
      durationMin: leg.durationMin,
      seatClass: leg.seatClass,
      farePerPerson: leg.price,
      fareTotal: leg.price * groupSize,
      reference,
      referenceLabel: leg.mode === 'flight' ? 'PNR' : 'Train PNR',
      seats: seatsFor(leg.mode, names, index + 2),
      status: 'CONFIRMED',
      note:
        leg.mode === 'flight'
          ? 'Web check-in opens 48 hours before departure. Carry a photo ID.'
          : 'Carry a printed or digital ticket and a photo ID. Boarding station is on the ticket.',
    }
  })

  const hotelVoucher = {
    kind: 'hotel',
    id: hotel.id,
    label: 'Stay',
    name: hotel.name,
    area: hotel.area,
    address: `${hotel.area}, ${plan.destination.name} ${plan.destination.state ? `· ${plan.destination.state}` : ''}`,
    checkIn: plan.query.startDate,
    checkOut: plan.query.checkOut,
    checkInLabel: plan.query.startDate,
    checkOutLabel: plan.query.checkOut,
    nights,
    rooms,
    guests: groupSize,
    roomType: groupSize > 2 ? 'Twin rooms with extra bed' : 'Double room',
    pricePerNight: hotel.price,
    total: stayTotal,
    reference: `WND-${randomRef(6)}`,
    referenceLabel: 'Voucher',
    status: 'CONFIRMED',
    cancellation: 'Free cancellation until 48 hours before check-in (simulated).',
    amenities: hotel.amenities,
  }

  const expenses = [
    { label: 'Outbound ' + (outbound.mode === 'flight' ? 'flight' : 'train'), detail: `${outbound.carrier} ${outbound.code} · ${groupSize} × ₹${outbound.price.toLocaleString('en-IN')}`, amount: outbound.price * groupSize, kind: 'transport' },
    { label: 'Return ' + (inbound.mode === 'flight' ? 'flight' : 'train'), detail: `${inbound.carrier} ${inbound.code} · ${groupSize} × ₹${inbound.price.toLocaleString('en-IN')}`, amount: inbound.price * groupSize, kind: 'transport' },
    { label: 'Hotel stay', detail: `${hotel.name} · ${nights} night${nights > 1 ? 's' : ''} · ${rooms} room${rooms > 1 ? 's' : ''}`, amount: stayTotal, kind: 'stay' },
    { label: 'Meals on the itinerary', detail: `${plan.itinerary.length} days · local picks`, amount: food, kind: 'food' },
    { label: 'Monuments and activities', detail: `${plan.itineraryTotals.entry ? 'Entry tickets included' : 'No paid entries planned'}`, amount: sights, kind: 'activity' },
    { label: 'Local rides', detail: 'Autos, cabs and transfers between stops', amount: localTransit, kind: 'local' },
    { label: 'GST', detail: '5% on transport and stay', amount: taxes, kind: 'tax' },
    { label: 'Booking fee', detail: 'Simulated convenience fee', amount: bookingFee, kind: 'fee' },
  ]

  return {
    bookingRef,
    createdAt: new Date().toISOString(),
    status: 'CONFIRMED',
    simulated: true,
    destination: plan.destination.name,
    dates: { start: plan.query.startDate, end: plan.query.endDate },
    travellers: names,
    groupSize,
    tickets: transportTickets,
    hotelVoucher,
    expenses,
    total,
    budget: plan.budget.limit,
    remaining: plan.budget.limit - total,
    payment: {
      method: 'Simulated UPI · success',
      transactionId: `SIM${randomRef(8)}`,
      status: 'Paid (test mode)',
      note: 'No money moved. This is a booking simulator.',
    },
    itinerary: plan.itinerary,
    notice:
      'Demo booking. PNRs, vouchers and payment IDs are generated locally and are not valid for travel.',
  }
}
