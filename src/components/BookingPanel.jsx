import { dateShort, estimateTotal, inr, minutes } from '../lib/format.js'

function TransportOption({ option, active, onSelect, recommended }) {
  return (
    <button
      onClick={() => onSelect(option.id)}
      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
        active ? 'border-clay/60 bg-clay-soft/30' : 'border-line hover:border-ink/25'
      }`}
    >
      <span className={`mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${active ? 'border-clay' : 'border-line'}`}>
        {active && <span className="h-2 w-2 rounded-full bg-clay" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium">{option.carrier}</span>
          <span className="text-[10px] text-muted">{option.code}</span>
          <span className="rounded-full bg-cream px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-muted">
            {option.mode}
          </span>
          {recommended && (
            <span className="rounded-full bg-moss-soft px-1.5 py-0.5 text-[9px] font-medium text-moss">Best fit</span>
          )}
        </span>
        <span className="mt-1 block text-[11px] text-muted">
          {option.fromCode} {option.departTime} → {option.toCode} {option.arriveTime}
          {option.dayOffset ? ` +${option.dayOffset}` : ''} · {minutes(option.durationMin)} · {option.seatClass}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-sm font-medium tabular">{inr(option.price)}</span>
        <span className="block text-[10px] text-muted">per person</span>
      </span>
    </button>
  )
}

function HotelOption({ hotel, active, onSelect }) {
  return (
    <button
      onClick={() => onSelect(hotel.id)}
      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
        active ? 'border-clay/60 bg-clay-soft/30' : 'border-line hover:border-ink/25'
      }`}
    >
      <span className={`mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${active ? 'border-clay' : 'border-line'}`}>
        {active && <span className="h-2 w-2 rounded-full bg-clay" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium">{hotel.name}</span>
          {hotel.recommended && (
            <span className="rounded-full bg-moss-soft px-1.5 py-0.5 text-[9px] font-medium text-moss">Auto-pick</span>
          )}
        </span>
        <span className="mt-0.5 block text-[11px] text-muted">
          {hotel.area} · {hotel.stars}★ · score {hotel.proximity.score} · avg {hotel.proximity.avgKm} km
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-sm font-medium tabular">{inr(hotel.price)}</span>
        <span className="block text-[10px] text-muted">per night</span>
      </span>
    </button>
  )
}

function TicketCard({ ticket }) {
  const isFlight = ticket.mode === 'flight'
  return (
    <div className="print-break overflow-hidden rounded-xl border border-line">
      <div className="flex items-center justify-between gap-3 border-b border-dashed border-line bg-cream/60 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-base">{isFlight ? '✈️' : '🚆'}</span>
          <p className="text-[11px] font-medium">
            {ticket.label} · {ticket.carrier} {ticket.code}
          </p>
        </div>
        <span className="rounded-full bg-moss-soft px-2 py-0.5 text-[9px] font-medium uppercase tracking-wide text-moss">
          {ticket.status}
        </span>
      </div>
      <div className="px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-2xl leading-none">{ticket.departTime}</p>
            <p className="mt-1 text-[11px] font-medium">{ticket.fromCode}</p>
            <p className="text-[10px] text-muted">{ticket.fromCity}</p>
          </div>
          <div className="flex-1 text-center">
            <p className="text-[10px] text-muted">{minutes(ticket.durationMin)}</p>
            <div className="my-1 flex items-center gap-1 text-muted">
              <span className="h-1.5 w-1.5 rounded-full border border-muted" />
              <span className="h-px flex-1 border-t border-dashed border-line" />
              <span className="text-[9px]">{isFlight ? 'non-stop' : 'rail'}</span>
              <span className="h-px flex-1 border-t border-dashed border-line" />
              <span className="h-1.5 w-1.5 rounded-full bg-muted" />
            </div>
            <p className="text-[10px] text-muted">{ticket.dateLabel}</p>
          </div>
          <div className="text-right">
            <p className="font-display text-2xl leading-none">{ticket.arriveTime}</p>
            <p className="mt-1 text-[11px] font-medium">{ticket.toCode}</p>
            <p className="text-[10px] text-muted">{ticket.toCity}</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-cream/70 px-3 py-2">
          <div>
            <p className="text-[9px] uppercase tracking-[0.14em] text-muted">{ticket.referenceLabel}</p>
            <p className="font-mono text-sm font-semibold tracking-[0.14em]">{ticket.reference}</p>
          </div>
          <p className="text-[11px] text-muted">{ticket.seatClass} · {ticket.fareTotal > 0 ? inr(ticket.fareTotal) : ''}</p>
        </div>

        <div className="mt-3 grid gap-x-4 gap-y-1 sm:grid-cols-2">
          {ticket.seats.map((seat) => (
            <div key={seat.name} className="flex items-baseline justify-between gap-2 text-[11px]">
              <span className="truncate text-muted">{seat.name}</span>
              <span className="shrink-0 tabular text-ink">{seat.seat}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-muted">{ticket.note}</p>
      </div>
    </div>
  )
}

function HotelVoucher({ voucher }) {
  return (
    <div className="print-break overflow-hidden rounded-xl border border-line">
      <div className="flex items-center justify-between gap-3 border-b border-dashed border-line bg-cream/60 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-base">🛏️</span>
          <p className="text-[11px] font-medium">{voucher.name}</p>
        </div>
        <span className="rounded-full bg-moss-soft px-2 py-0.5 text-[9px] font-medium uppercase tracking-wide text-moss">
          {voucher.status}
        </span>
      </div>
      <div className="px-4 py-3">
        <p className="text-[11px] text-muted">{voucher.address}</p>
        <div className="mt-3 grid grid-cols-2 gap-3 text-[11px] sm:grid-cols-4">
          <div>
            <p className="text-[9px] uppercase tracking-wide text-muted">Check in</p>
            <p className="font-medium">{dateShort(voucher.checkIn)}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-wide text-muted">Check out</p>
            <p className="font-medium">{dateShort(voucher.checkOut)}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-wide text-muted">Rooms</p>
            <p className="font-medium">{voucher.rooms} room{voucher.rooms > 1 ? 's' : ''} · {voucher.nights} nights</p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-wide text-muted">Guests</p>
            <p className="font-medium">{voucher.guests}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-cream/70 px-3 py-2">
          <div>
            <p className="text-[9px] uppercase tracking-[0.14em] text-muted">{voucher.referenceLabel}</p>
            <p className="font-mono text-sm font-semibold tracking-[0.14em]">{voucher.reference}</p>
          </div>
          <p className="text-[11px] text-muted">{voucher.roomType} · {inr(voucher.total)}</p>
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-muted">{voucher.cancellation}</p>
      </div>
    </div>
  )
}

function Confirmation({ plan, booking, onEdit, onDownload }) {
  return (
    <div className="space-y-4">
      <div className="card border-moss/40 bg-moss-soft/40 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-moss">Booking confirmed · simulated</p>
            <h2 className="mt-1 font-display text-2xl">You are going to {booking.destination}</h2>
            <p className="mt-1 text-xs text-muted">
              {booking.bookingRef} · {plan.query.startDate} to {plan.query.endDate} · {booking.groupSize}{' '}
              {booking.groupSize === 1 ? 'traveller' : 'travellers'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <button
              onClick={onDownload}
              className="rounded-lg border border-line bg-paper px-3 py-2 text-xs font-medium transition hover:border-ink/30"
            >
              Download summary
            </button>
            <button
              onClick={() => window.print()}
              className="rounded-lg border border-line bg-paper px-3 py-2 text-xs font-medium transition hover:border-ink/30"
            >
              Print
            </button>
            <button
              onClick={onEdit}
              className="rounded-lg bg-ink px-3 py-2 text-xs font-medium text-cream transition hover:bg-clay"
            >
              Swap a leg
            </button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg bg-paper/80 px-3 py-2">
            <p className="text-[9px] uppercase tracking-wide text-muted">Total paid</p>
            <p className="font-display text-lg">{inr(booking.total)}</p>
          </div>
          <div className="rounded-lg bg-paper/80 px-3 py-2">
            <p className="text-[9px] uppercase tracking-wide text-muted">Payment</p>
            <p className="text-xs font-medium">{booking.payment.status}</p>
          </div>
          <div className="rounded-lg bg-paper/80 px-3 py-2">
            <p className="text-[9px] uppercase tracking-wide text-muted">Budget</p>
            <p className="text-xs font-medium">{inr(booking.budget)}</p>
          </div>
          <div className="rounded-lg bg-paper/80 px-3 py-2">
            <p className="text-[9px] uppercase tracking-wide text-muted">
              {booking.remaining >= 0 ? 'Left over' : 'Over budget'}
            </p>
            <p className="text-xs font-medium">{inr(Math.abs(booking.remaining))}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {booking.tickets.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} />
        ))}
        <HotelVoucher voucher={booking.hotelVoucher} />
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-line bg-cream/50 px-4 py-3">
          <h3 className="font-display text-lg">Consolidated expenses</h3>
          <p className="text-[11px] text-muted">All travellers, all legs, one total.</p>
        </div>
        <table className="w-full text-left text-xs">
          <tbody>
            {booking.expenses.map((expense) => (
              <tr key={expense.label} className="border-b border-line/60 last:border-0">
                <td className="px-4 py-2.5">
                  <p className="font-medium">{expense.label}</p>
                  <p className="text-[10px] text-muted">{expense.detail}</p>
                </td>
                <td className="px-4 py-2.5 text-right tabular">{inr(expense.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-cream/60">
              <td className="px-4 py-3 text-sm font-medium">Total</td>
              <td className="px-4 py-3 text-right font-display text-lg tabular">{inr(booking.total)}</td>
            </tr>
          </tfoot>
        </table>
        <p className="border-t border-line/70 px-4 py-2.5 text-[10px] leading-relaxed text-muted">{booking.notice}</p>
      </div>
    </div>
  )
}

export default function BookingPanel({ plan, selection, onSelect, booking, onBook, bookingLoading, onEdit, onDownload }) {
  if (booking) {
    return <Confirmation plan={plan} booking={booking} onEdit={onEdit} onDownload={onDownload} />
  }

  const estimate = estimateTotal(plan, selection)
  const outboundRecommended = plan.transport.recommended.outbound
  const returnRecommended = plan.transport.recommended.return

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
      <div className="space-y-4">
        <div className="card p-5">
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Step 1 · review and swap</p>
          <h2 className="mt-1 font-display text-2xl">Every leg, your choice</h2>
          <p className="mt-1 text-sm text-muted">
            The engine picked the best-fit outbound, return and hotel. Select another option to swap it. Booking
            uses whatever is selected here.
          </p>
        </div>

        <div className="card p-4">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-lg">Outbound · {plan.transport.outbound[0]?.dateLabel}</h3>
            <p className="text-[11px] text-muted">{plan.transport.distanceKm} km door to door</p>
          </div>
          <div className="mt-3 space-y-2">
            {plan.transport.outbound.map((option) => (
              <TransportOption
                key={option.id}
                option={option}
                active={selection.outbound === option.id}
                recommended={outboundRecommended === option.id}
                onSelect={(id) => onSelect({ outbound: id })}
              />
            ))}
          </div>
        </div>

        <div className="card p-4">
          <h3 className="font-display text-lg">Return · {plan.transport.return[0]?.dateLabel}</h3>
          <div className="mt-3 space-y-2">
            {plan.transport.return.map((option) => (
              <TransportOption
                key={option.id}
                option={option}
                active={selection.return === option.id}
                recommended={returnRecommended === option.id}
                onSelect={(id) => onSelect({ return: id })}
              />
            ))}
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-lg">Stay</h3>
            <p className="text-[11px] text-muted">{plan.nights} nights · {plan.rooms} rooms</p>
          </div>
          <div className="mt-3 space-y-2">
            {plan.hotels.map((hotel) => (
              <HotelOption
                key={hotel.id}
                hotel={hotel}
                active={selection.hotel === hotel.id}
                onSelect={(id) => onSelect({ hotel: id })}
              />
            ))}
          </div>
        </div>
      </div>

      <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
        <div className="card p-5">
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Step 2 · confirm</p>
          <h3 className="mt-1 font-display text-xl">Trip summary</h3>
          <dl className="mt-3 space-y-1.5 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-muted">{estimate.outbound.carrier} · outbound</dt>
              <dd className="tabular">{inr(estimate.outbound.price * plan.query.groupSize)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">{estimate.inbound.carrier} · return</dt>
              <dd className="tabular">{inr(estimate.inbound.price * plan.query.groupSize)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Stay · {estimate.hotel.name}</dt>
              <dd className="tabular">{inr(estimate.stay)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Food</dt>
              <dd className="tabular">{inr(estimate.food)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Sights</dt>
              <dd className="tabular">{inr(estimate.sights)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Local rides</dt>
              <dd className="tabular">{inr(estimate.localTransit)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">GST</dt>
              <dd className="tabular">{inr(estimate.taxes)}</dd>
            </div>
            <div className="mt-2 flex justify-between gap-2 border-t border-line pt-2 text-sm">
              <dt className="font-medium">Estimated total</dt>
              <dd className="font-display text-lg tabular">{inr(estimate.total)}</dd>
            </div>
            <div className="flex justify-between gap-2 text-[11px]">
              <dt className="text-muted">Per person</dt>
              <dd className="tabular text-muted">{inr(estimate.perPerson)}</dd>
            </div>
            <div className="flex justify-between gap-2 text-[11px]">
              <dt className="text-muted">Budget</dt>
              <dd className={`tabular ${estimate.remaining >= 0 ? 'text-moss' : 'text-clay'}`}>
                {inr(estimate.remaining)} {estimate.remaining >= 0 ? 'left' : 'over'}
              </dd>
            </div>
          </dl>

          <button
            onClick={onBook}
            disabled={bookingLoading}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-3 text-sm font-medium text-cream transition hover:bg-clay disabled:opacity-60"
          >
            {bookingLoading ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-cream/30 border-t-cream" />
                Booking all legs
              </>
            ) : (
              <>Auto-book entire trip</>
            )}
          </button>
          <p className="mt-2 text-center text-[10px] leading-relaxed text-muted">
            One click books the outbound, return and hotel, then issues mock PNRs and a voucher. No real payment is
            taken.
          </p>
        </div>

        <div className="card bg-cream/50 p-4">
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Booking engine</p>
          <ul className="mt-2 space-y-1.5 text-[11px] text-muted">
            <li>1. Best-fit legs scored on fare, duration and departure time.</li>
            <li>2. Hotel = top Sightseeing Proximity Index within the stay budget.</li>
            <li>3. A simulated payment issues PNRs, seats and a hotel voucher.</li>
          </ul>
        </div>
      </aside>
    </div>
  )
}
