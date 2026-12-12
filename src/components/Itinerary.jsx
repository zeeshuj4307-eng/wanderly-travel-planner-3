import { inr, minutes, weatherIcon } from '../lib/format.js'

const ICONS = {
  sight: '🏛️',
  food: '🍽️',
  market: '🛍️',
  transit: '🚕',
  departure: '✈️',
}

function StopRow({ stop }) {
  if (stop.type === 'transit') {
    return (
      <div className="flex items-center gap-3 py-1 pl-1">
        <div className="w-12 shrink-0 text-right">
          <p className="text-[10px] font-medium tabular text-muted">{stop.time || ''}</p>
        </div>
        <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
          <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 border-l border-dashed border-line" />
          <span className="z-10 rounded-full bg-paper px-0.5 text-[10px] text-muted">↓</span>
        </span>
        <p className="text-[11px] text-muted">
          <span className="text-ink">{stop.title}</span> · {stop.subtitle}
          {stop.cost > 0 && <span className="tabular"> · {inr(stop.cost)}</span>}
        </p>
      </div>
    )
  }

  return (
    <div className="flex gap-3 py-2.5">
      <div className="w-12 shrink-0 pt-0.5 text-right">
        <p className="text-[11px] font-medium tabular">{stop.time || '—'}</p>
      </div>
      <div className="relative flex w-6 shrink-0 justify-center">
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line" />
        <span className="z-10 mt-0.5 grid h-6 w-6 place-items-center rounded-full border border-line bg-paper text-[11px]">
          {ICONS[stop.type] || '•'}
        </span>
      </div>
      <div className="min-w-0 flex-1 pb-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium leading-snug">{stop.title}</p>
            {stop.subtitle && <p className="mt-0.5 text-[11px] text-muted">{stop.subtitle}</p>}
          </div>
          {stop.cost > 0 && <p className="shrink-0 text-xs tabular text-muted">{inr(stop.cost)}</p>}
        </div>
        {stop.dish && (
          <p className="mt-1.5 inline-flex rounded-lg bg-clay-soft/60 px-2 py-1 text-[11px] text-clay">
            <span className="mr-1">Must try:</span> {stop.dish}
          </p>
        )}
        {stop.buy && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            <span className="text-[11px] text-muted">Buy:</span>
            {stop.buy.map((item) => (
              <span key={item} className="rounded-full border border-line px-2 py-0.5 text-[10px] text-muted">
                {item}
              </span>
            ))}
          </div>
        )}
        {stop.note && <p className="mt-1 text-[11px] leading-relaxed text-muted">{stop.note}</p>}
      </div>
    </div>
  )
}

export default function Itinerary({ plan }) {
  return (
    <div className="space-y-5">
      {plan.reroute && (
        <div className="card border-moss/40 bg-moss-soft/50 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-moss">Re-routed plan</p>
              <p className="mt-1 font-display text-lg">{plan.reroute.label}</p>
              <p className="text-xs text-muted">{plan.reroute.description}</p>
            </div>
            <span className="rounded-full bg-paper px-2.5 py-1 text-[10px] text-moss">
              {plan.reroute.changes.length} change{plan.reroute.changes.length === 1 ? '' : 's'}
            </span>
          </div>
          <ul className="mt-3 space-y-1.5">
            {plan.reroute.changes.map((change, index) => (
              <li key={index} className="text-[11px] leading-relaxed text-muted">
                <span className="font-medium text-ink">Day {change.day}:</span> {change.from} → {change.to}. {change.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-[10px] leading-relaxed text-muted">
        Slot times are planning targets. Each ride is listed between stops with its own duration and group fare.
      </p>

      <div className="flex flex-wrap gap-1.5">
        {plan.itinerary.map((day) => (
          <button
            key={day.day}
            onClick={() => document.getElementById(`day-${day.day}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="rounded-full border border-line bg-paper px-3 py-1.5 text-[11px] text-muted transition hover:border-clay/40 hover:text-clay"
          >
            {day.label} · {day.dateLabel}
          </button>
        ))}
      </div>

      {plan.itinerary.map((day, index) => (
        <article key={day.day} id={`day-${day.day}`} className="card scroll-mt-24 overflow-hidden">
          <header className="flex flex-col gap-2 border-b border-line/80 bg-cream/50 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink text-cream">
                <span className="font-display text-lg leading-none">{day.day}</span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-muted">{day.label} · {day.dateLabel}</p>
                  {plan.weather[index] && (
                    <span className="text-[10px] text-muted">
                      {weatherIcon(plan.weather[index].condition)} {plan.weather[index].tempC}°C
                    </span>
                  )}
                </div>
                <h3 className="mt-0.5 font-display text-lg leading-snug">{day.headline}</h3>
                <p className="mt-0.5 text-[11px] text-muted">{plan.ai.dayNotes?.[day.day] || `Estimated ${inr(day.totals.total)} for the group.`}</p>
              </div>
            </div>
            <div className="shrink-0 rounded-xl border border-line bg-paper px-3 py-2 text-right">
              <p className="font-display text-lg leading-none">{inr(day.totals.total)}</p>
              <p className="mt-0.5 text-[10px] text-muted">day total · {minutes(day.totals.transitMinutes)} moving</p>
            </div>
          </header>

          <div className="px-4 py-2 sm:px-5">
            {day.stops.map((stop, stopIndex) => (
              <StopRow key={`${day.day}-${stopIndex}-${stop.title}`} stop={stop} />
            ))}
          </div>

          <footer className="flex flex-wrap gap-x-6 gap-y-1 border-t border-line/80 bg-cream/40 px-5 py-2.5 text-[11px] text-muted">
            <span>Sights <span className="tabular text-ink">{inr(day.totals.entry)}</span></span>
            <span>Food <span className="tabular text-ink">{inr(day.totals.food)}</span></span>
            <span>Rides <span className="tabular text-ink">{inr(day.totals.transit)}</span></span>
            <span className="ml-auto">Day {day.day} of {plan.itinerary.length}</span>
          </footer>
        </article>
      ))}

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
          <span className="font-medium text-ink">Trip totals</span>
          <span>Sights <span className="tabular text-ink">{inr(plan.itineraryTotals.entry)}</span></span>
          <span>Food <span className="tabular text-ink">{inr(plan.itineraryTotals.food)}</span></span>
          <span>Local rides <span className="tabular text-ink">{inr(plan.itineraryTotals.transit)}</span></span>
          <span>Moving time <span className="tabular text-ink">{minutes(plan.itineraryTotals.transitMinutes)}</span></span>
          <span className="ml-auto">Meal and ride costs are for the whole group.</span>
        </div>
      </div>
    </div>
  )
}
