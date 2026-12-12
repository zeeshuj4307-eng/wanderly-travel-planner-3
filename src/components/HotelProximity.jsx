import { inr, minutes } from '../lib/format.js'
import ProximityMap from './ProximityMap.jsx'

function ScoreBar({ score }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
      <div
        className={`h-full rounded-full ${score >= 80 ? 'bg-moss' : score >= 60 ? 'bg-gold' : 'bg-clay'}`}
        style={{ width: `${score}%` }}
      />
    </div>
  )
}

export default function HotelProximity({ plan, selection, onSelectHotel }) {
  const selected = plan.hotels.find((h) => h.id === selection.hotel) || plan.hotels[0]
  const stops = plan.itinerary.flatMap((day) =>
    day.stops
      .filter((s) => ['sight', 'food', 'market'].includes(s.type) && s.coords)
      .map((s) => ({ title: s.title, coords: s.coords, day: day.day })),
  )

  return (
    <div className="space-y-5">
      <div className="card p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Proximity engine</p>
            <h2 className="mt-1 font-display text-2xl">Stay close to the plan</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Every hotel is scored against all {plan.hotels[0]?.proximity.count} planned stops: sights, restaurant
              picks and markets. The score falls as the average distance and travel time rise. A far outlier lowers
              it further. The auto-pick is the highest-scoring hotel whose stay fits about half the trip budget; if
              none fit, it takes the closest hotel.
            </p>
          </div>
          <div className="shrink-0 rounded-xl border border-line bg-cream/60 px-3 py-2 text-[11px] text-muted">
            <p className="font-medium text-ink">Sightseeing Proximity Index</p>
            <p className="mt-1 tabular">score = 100 − 8 × avg km − outlier penalty</p>
            <p className="tabular">travel time at 16 km/h + 5 min wait</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="card p-4 lg:sticky lg:top-24 lg:self-start">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <p className="text-xs font-medium">Route cluster</p>
            <p className="text-[11px] text-muted">{selected.name}</p>
          </div>
          <ProximityMap hotel={selected} stops={stops} />
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line/70 pt-3 text-center">
            <div>
              <p className="font-display text-lg leading-none">{selected.proximity.score}</p>
              <p className="mt-1 text-[10px] uppercase tracking-wide text-muted">Score</p>
            </div>
            <div>
              <p className="font-display text-lg leading-none">{selected.proximity.avgKm} km</p>
              <p className="mt-1 text-[10px] uppercase tracking-wide text-muted">Avg distance</p>
            </div>
            <div>
              <p className="font-display text-lg leading-none">{minutes(selected.proximity.avgMinutes)}</p>
              <p className="mt-1 text-[10px] uppercase tracking-wide text-muted">Avg ride</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {plan.hotels.map((hotel) => {
            const active = hotel.id === selection.hotel
            return (
              <button
                key={hotel.id}
                onClick={() => onSelectHotel(hotel.id)}
                className={`card w-full p-4 text-left transition ${
                  active ? 'border-clay/60 ring-1 ring-clay/30' : 'hover:border-ink/25'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-semibold ${
                      active ? 'bg-clay text-white' : 'bg-cream text-muted'
                    }`}
                  >
                    #{hotel.rank}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-display text-base leading-tight">{hotel.name}</p>
                      {hotel.recommended && (
                        <span className="rounded-full bg-moss-soft px-2 py-0.5 text-[10px] font-medium text-moss">
                          Auto-pick
                        </span>
                      )}
                      {!hotel.withinBudget && (
                        <span className="rounded-full bg-clay-soft px-2 py-0.5 text-[10px] font-medium text-clay">
                          Over stay budget
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {hotel.area} · {hotel.stars}★ · guest rating {hotel.rating}/5 · {hotel.vibe}
                    </p>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-muted">Proximity score</span>
                        <span className="font-medium">{hotel.proximity.score}/100</span>
                      </div>
                      <div className="mt-1">
                        <ScoreBar score={hotel.proximity.score} />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
                        <span>Avg {hotel.proximity.avgKm} km</span>
                        <span>{minutes(hotel.proximity.avgMinutes)} avg ride</span>
                        <span>Farthest {hotel.proximity.farthestKm} km</span>
                      </div>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-muted">{hotel.note}</p>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {hotel.amenities.map((a) => (
                        <span key={a} className="rounded-full border border-line px-2 py-0.5 text-[10px] text-muted">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-lg leading-none">{inr(hotel.price)}</p>
                    <p className="mt-0.5 text-[10px] text-muted">per night</p>
                    <p className="mt-2 text-[11px] text-muted">
                      {inr(hotel.stayTotal)}
                      <br />
                      {plan.nights} nights
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
          <p className="px-1 text-[11px] leading-relaxed text-muted">
            Hotel choice updates the booking. Day plans keep their slot times and picks, so you can compare stays
            without losing the itinerary.
          </p>
        </div>
      </div>
    </div>
  )
}
