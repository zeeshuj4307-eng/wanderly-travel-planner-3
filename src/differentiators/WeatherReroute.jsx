export default function WeatherReroute({ plan, onReroute, rerouting }) {
  const active = plan.reroute
  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-muted">
        Re-plans the current days when the weather turns or a sight is packed. This demo uses offline rules: rain
        swaps outdoor sights for indoor ones, crowds move popular stops to opening hour. Swap the rules in{' '}
        <code className="rounded bg-cream px-1 py-0.5 text-[11px]">server/engine/reroute.js</code> to use a live feed.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onReroute('rain')}
          disabled={Boolean(rerouting)}
          className="rounded-lg border border-line bg-paper px-3.5 py-2 text-xs font-medium transition hover:border-moss/50 hover:text-moss disabled:opacity-50"
        >
          {rerouting === 'rain' ? 'Re-planning…' : '☔ Apply rain plan'}
        </button>
        <button
          onClick={() => onReroute('crowd')}
          disabled={Boolean(rerouting)}
          className="rounded-lg border border-line bg-paper px-3.5 py-2 text-xs font-medium transition hover:border-clay/50 hover:text-clay disabled:opacity-50"
        >
          {rerouting === 'crowd' ? 'Re-planning…' : '👥 Apply low-crowd plan'}
        </button>
      </div>

      {active && (
        <div className="rounded-xl border border-line bg-cream/60 p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs font-medium">{active.label}</p>
            <p className="text-[10px] text-muted">
              Applied {new Date(active.appliedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <ul className="mt-2 space-y-1.5">
            {active.changes.length ? (
              active.changes.map((change, index) => (
                <li key={index} className="text-[11px] leading-relaxed text-muted">
                  <span className="font-medium text-ink">Day {change.day}:</span> {change.from} → {change.to}
                </li>
              ))
            ) : (
              <li className="text-[11px] text-muted">No changes were needed.</li>
            )}
          </ul>
          <p className="mt-2 text-[10px] text-muted">Open the Itinerary tab to see the updated times, rides and totals.</p>
        </div>
      )}
    </div>
  )
}
