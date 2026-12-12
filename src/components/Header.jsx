export default function Header({ plan, onReset }) {
  return (
    <header className="border-b border-line/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-lg text-cream">✦</span>
          <div>
            <p className="font-display text-lg leading-none tracking-tight">Wanderly</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-muted">
              Trip planner & booking desk
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {plan && (
            <span
              className={`hidden rounded-full px-3 py-1 text-[11px] font-medium sm:inline-block ${
                plan.ai.source === 'gemini'
                  ? 'bg-moss-soft text-moss'
                  : 'bg-clay-soft text-clay'
              }`}
            >
              {plan.ai.source === 'gemini' ? 'Gemini notes on' : 'Offline engine'}
            </span>
          )}
          {plan && (
            <button
              onClick={onReset}
              className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-ink/40"
            >
              New plan
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
