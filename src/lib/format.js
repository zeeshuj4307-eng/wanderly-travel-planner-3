export const inr = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`

export const dateShort = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

export const dateLong = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })

export const dateRange = (start, end) => `${dateShort(start)} – ${dateShort(end)}`

export const minutes = (value) => {
  const m = Number(value) || 0
  if (m < 60) return `${m} min`
  return `${Math.floor(m / 60)}h ${m % 60 ? `${m % 60}m` : ''}`.trim()
}

export const weatherIcon = (condition = '') => {
  const key = condition.toLowerCase()
  if (key.includes('rain')) return '🌦️'
  if (key.includes('cloud')) return '⛅'
  if (key.includes('humid')) return '🌤️'
  if (key.includes('haze') || key.includes('fog')) return '🌫️'
  if (key.includes('breeze')) return '🍃'
  if (key.includes('snow')) return '🌨️'
  return '☀️'
}

export function estimateTotal(plan, selection) {
  if (!plan || !selection) return null
  const outbound = plan.transport.outbound.find((o) => o.id === selection.outbound) || plan.transport.outbound[0]
  const inbound = plan.transport.return.find((o) => o.id === selection.return) || plan.transport.return[0]
  const hotel = plan.hotels.find((h) => h.id === selection.hotel) || plan.hotels[0]
  const transport = (outbound.price + inbound.price) * plan.query.groupSize
  const stay = hotel.price * plan.rooms * plan.nights
  const { food, entry, transit } = {
    food: plan.itineraryTotals.food,
    entry: plan.itineraryTotals.entry,
    transit: plan.itineraryTotals.transit,
  }
  const taxes = Math.round(((transport + stay) * 0.05) / 50) * 50
  const total = transport + stay + food + entry + transit + taxes
  return {
    transport,
    stay,
    food,
    sights: entry,
    localTransit: transit,
    taxes,
    total,
    perPerson: Math.round(total / plan.query.groupSize),
    remaining: plan.budget.limit - total,
    percent: Math.round((total / plan.budget.limit) * 100),
    outbound,
    inbound,
    hotel,
  }
}

export function downloadBooking(plan, booking) {
  const lines = []
  lines.push('WANDERLY — SIMULATED TRIP CONFIRMATION')
  lines.push('=====================================')
  lines.push(`Booking ref: ${booking.bookingRef}`)
  lines.push(`Destination: ${plan.destination.name}`)
  lines.push(`Dates: ${plan.query.startDate} to ${plan.query.endDate}`)
  lines.push(`Travellers: ${booking.groupSize}`)
  lines.push('')
  lines.push('TICKETS')
  booking.tickets.forEach((t) => {
    lines.push(`- ${t.label}: ${t.carrier} ${t.code} | ${t.fromCity} ${t.departTime} -> ${t.toCity} ${t.arriveTime} | ${t.date} | ${t.seatClass}`)
    lines.push(`  ${t.referenceLabel}: ${t.reference} | Fare: ₹${t.fareTotal}`)
    t.seats.forEach((s) => lines.push(`  ${s.name}: ${s.seat}`))
  })
  lines.push('')
  lines.push('STAY')
  lines.push(`- ${booking.hotelVoucher.name}, ${booking.hotelVoucher.address}`)
  lines.push(`  ${booking.hotelVoucher.checkIn} to ${booking.hotelVoucher.checkOut} | ${booking.hotelVoucher.nights} nights | ${booking.hotelVoucher.rooms} rooms | Voucher ${booking.hotelVoucher.reference}`)
  lines.push('')
  lines.push('ITINERARY')
  plan.itinerary.forEach((day) => {
    lines.push(`Day ${day.day} (${day.dateLabel}) — ${day.headline}`)
    day.stops.forEach((s) => {
      if (s.type === 'transit') lines.push(`  [transit] ${s.title} (${s.subtitle})`)
      else lines.push(`  ${s.time || ''} ${s.title}${s.dish ? ` — eat: ${s.dish}` : ''}${s.buy ? ` — buy: ${s.buy.join(', ')}` : ''}`)
    })
    lines.push('')
  })
  lines.push('EXPENSES')
  booking.expenses.forEach((e) => lines.push(`${e.label}: ₹${e.amount}`))
  lines.push(`TOTAL: ₹${booking.total}`)
  lines.push('')
  lines.push(booking.notice)

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `wanderly-${booking.bookingRef}.txt`
  a.click()
  URL.revokeObjectURL(url)
}
