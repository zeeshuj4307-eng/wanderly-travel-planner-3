import { differentiators } from '../differentiators/registry.js'

export default function Labs({ plan, booking, onReroute, rerouting }) {
  return (
    <div className="space-y-5">
      <div className="card p-5">
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Differentiator slot</p>
        <h2 className="mt-1 font-display text-2xl">Plug-in modules</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Two modules are wired in as examples. Each one is a separate file with a clear contract. Add an entry to{' '}
          <code className="rounded bg-cream px-1 py-0.5 text-[11px]">src/differentiators/registry.js</code> and it
          appears here. Server-side changes live behind{' '}
          <code className="rounded bg-cream px-1 py-0.5 text-[11px]">POST /api/reroute</code>.
        </p>
      </div>

      {differentiators.map((item) => {
        const Plugin = item.component
        return (
          <section key={item.id} className="card overflow-hidden">
            <header className="flex flex-wrap items-start justify-between gap-2 border-b border-line/80 bg-cream/40 px-5 py-3.5">
              <div>
                <h3 className="font-display text-lg">{item.name}</h3>
                <p className="text-[11px] text-muted">{item.blurb}</p>
              </div>
              <span className="rounded-full border border-line bg-paper px-2 py-0.5 text-[10px] text-muted">
                {item.tag}
              </span>
            </header>
            <div className="p-5">
              <Plugin plan={plan} booking={booking} onReroute={onReroute} rerouting={rerouting} />
            </div>
          </section>
        )
      })}
    </div>
  )
}
