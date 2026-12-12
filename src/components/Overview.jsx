import { dateRange, inr, minutes, weatherIcon } from '../lib/format.js'

function Stat({ label, value, sub }) {
  return (
    <div className="card p-4">
      <p className="text-[10px] uppercase tracking-[0.16em] text-muted">{label}</p>
      <p className="mt-1.5 font-display text-xl leading-tight">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  )
}

export default function Overview({ plan, selection, onGoTo }) {
  const hotel = plan.hotels.find((h) => h.recommended) || plan.hotels[0]
  const outbound = plan.transport.outbound.find((o) => o.id === plan.transport.recommended.outbound)
  const inbound = plan.transport.return.find((o) => o.id === plan.transport.recommended.return)
  const fitTone =
    plan.budget.fit === 'under' ? 'text-moss' : plan.budget.fit === 'tight' ? 'text-gold' : 'text-clay'

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Destination"
          value={plan.destination.name}
          sub={`${plan.query.startDate.slice(0, 4)} · ${plan.destination.state}${plan.destination.generic ? ' (template)' : ''}`}
        />
        <Stat
          label="Dates"
          value={dateRange(plan.query.startDate, plan.query.endDate)}
          sub={`${plan.query.days} days · ${plan.nights} nights`}
        />
        <Stat
          label="Group"
          value={`${plan.query.groupSize} ${plan.query.groupSize === 1 ? 'traveller' : 'travellers'}`}
          sub={`${plan.rooms} room${plan.rooms > 1 ? 's' : ''} recommended`}
        />
        <Stat
          label="Estimated total"
          value={inr(plan.budget.total)}
          sub={`${inr(plan.budget.perPerson)} per person · ${plan.budget.percent}% of budget`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Trip brief</p>
              <h2 className="mt-1 font-display text-2xl leading-snug">{plan.destination.name} in {plan.query.days} days</h2>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide ${
                plan.ai.source === 'gemini' ? 'bg-moss-soft text-moss' : 'bg-clay-soft text-clay'
              }`}
            >
              {plan.ai.source === 'gemini' ? `Gemini · ${plan.ai.model}` : 'Offline planner'}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">{plan.destination.summary}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {plan.query.preferenceLabels.map((label) => (
              <span key={label} className="rounded-full bg-clay-soft/70 px-2.5 py-1 text-[11px] text-clay">
                {label}
              </span>
            ))}
          </div>
          <div className="mt-5 rounded-xl border border-line bg-cream/60 p-4">
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Planner note</p>
            <p className="mt-1.5 text-sm leading-relaxed">{plan.ai.summary}</p>
          </div>
          <div className="mt-3 rounded-xl border border-line/70 px-4 py-3">
            <p className="text-xs text-muted">
              <span className="font-medium text-ink">Local tip.</span> {plan.destination.localTip}
            </p>
          </div>
        </div>

        <div className="card flex flex-col justify-between p-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Budget</p>
            <p className="mt-1 font-display text-3xl">{inr(plan.budget.limit)}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
              <div
                className={`h-full rounded-full ${
                  plan.budget.fit === 'under' ? 'bg-moss' : plan.budget.fit === 'tight' ? 'bg-gold' : 'bg-clay'
                }`}
                style={{ width: `${Math.min(100, plan.budget.percent)}%` }}
              />
            </div>
            <p className={`mt-2 text-xs font-medium ${fitTone}`}>
              {plan.budget.fit === 'under'
                ? `${inr(plan.budget.remaining)} left of budget`
                : plan.budget.fit === 'tight'
                  ? `Close to the limit · ${inr(Math.abs(plan.budget.remaining))} ${plan.budget.remaining < 0 ? 'over' : 'left'}`
                  : `${inr(Math.abs(plan.budget.remaining))} over budget`}
            </p>
            <dl className="mt-4 space-y-1.5 text-xs">
              {[
                ['Travel', plan.budget.estimate.transport],
                ['Stay', plan.budget.estimate.stay],
                ['Food', plan.budget.estimate.food],
                ['Sights', plan.budget.estimate.sights],
                ['Local rides', plan.budget.estimate.localTransit],
                ['GST', plan.budget.estimate.taxes],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="text-muted">{label}</dt>
                  <dd className="tabular">{inr(value)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <button
            onClick={() => onGoTo('booking')}
            className="mt-4 w-full rounded-xl bg-ink py-2.5 text-xs font-medium text-cream transition hover:bg-clay"
          >
            Review and book
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <button onClick={() => onGoTo('hotels')} className="card group p-5 text-left transition hover:border-clay/40">
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Recommended stay</p>
            <span className="rounded-full bg-moss-soft px-2 py-0.5 text-[10px] font-medium text-moss">
              Score {hotel.proximity.score}/100
            </span>
          </div>
          <p className="mt-2 font-display text-lg">{hotel.name}</p>
          <p className="text-xs text-muted">
            {hotel.area} · {hotel.stars}★ · {inr(hotel.price)}/night
          </p>
          <p className="mt-3 text-xs text-muted">
            Avg <span className="text-ink">{hotel.proximity.avgKm} km</span> ·{' '}
            <span className="text-ink">{minutes(hotel.proximity.avgMinutes)}</span> to all planned stops
          </p>
          <p className="mt-1 text-[10px] text-muted">Best proximity among stays that fit the trip budget.</p>
          <p className="mt-3 text-xs font-medium text-clay group-hover:underline">See all 4 hotels and the map →</p>
        </button>

        <button onClick={() => onGoTo('booking')} className="card group p-5 text-left transition hover:border-clay/40">
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Auto-picked travel</p>
            <span className="rounded-full bg-clay-soft px-2 py-0.5 text-[10px] font-medium text-clay">
              Best value
            </span>
          </div>
          <p className="mt-2 font-display text-lg">
            {outbound.fromCode} → {outbound.toCode} · {outbound.carrier}
          </p>
          <p className="text-xs text-muted">
            {outbound.dateLabel} · {outbound.departTime}–{outbound.arriveTime} · {minutes(outbound.durationMin)} ·{' '}
            {inr(outbound.price)} per person
          </p>
          <p className="mt-2 text-xs text-muted">
            Return {inbound.dateLabel} · {inbound.departTime}–{inbound.arriveTime} · {inr(inbound.price)} per person
          </p>
          <p className="mt-3 text-xs font-medium text-clay group-hover:underline">Swap legs and book →</p>
        </button>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="font-display text-lg">Day by day</h3>
          <button onClick={() => onGoTo('itinerary')} className="text-xs text-clay hover:underline">
            Open full itinerary →
          </button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {plan.itinerary.map((day) => (
            <div key={day.day} className="card p-4">
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>{day.label}</span>
                <span>{day.dateLabel}</span>
              </div>
              <p className="mt-1.5 text-sm leading-snug">{day.headline}</p>
              <p className="mt-2 text-[11px] text-muted">{inr(day.totals.total)} estimated day cost</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {plan.weather.map((w) => (
          <div key={w.date} className="card flex items-start gap-3 p-4">
            <span className="text-2xl">{weatherIcon(w.condition)}</span>
            <div>
              <p className="text-xs text-muted">{new Date(`${w.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
              <p className="text-sm font-medium">
                {w.condition} · {w.tempC}°C
              </p>
              <p className="mt-1 text-[11px] leading-snug text-muted">{w.advisory}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
