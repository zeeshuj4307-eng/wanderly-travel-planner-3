import { useState } from 'react'

const DEMOS = [
  {
    label: 'Jaipur · heritage & food',
    prompt: '3-day trip to Jaipur under ₹25,000, love heritage sites, street food, and local markets',
  },
  {
    label: 'Goa · beach weekend',
    prompt: '4-day trip to Goa from Mumbai for 4 friends, budget ₹95,000, beaches, nightlife and seafood',
  },
  {
    label: 'Udaipur · couple',
    prompt: '2-day romantic trip to Udaipur from Delhi under ₹40,000 for 2, lakes, palaces and markets',
  },
  {
    label: 'Manali · mountains',
    prompt: '5-day trip to Manali from Delhi for 2, budget ₹45,000, mountains, cafes and easy treks',
  },
]

export default function PromptBar({ onSubmit, loading, variant = 'hero' }) {
  const [prompt, setPrompt] = useState(DEMOS[0].prompt)

  function submit(event) {
    event?.preventDefault()
    if (!prompt.trim() || loading) return
    onSubmit(prompt.trim())
  }

  return (
    <div className={variant === 'hero' ? 'mx-auto w-full max-w-3xl' : 'w-full'}>
      <form onSubmit={submit} className="card p-2 shadow-[0_16px_40px_-30px_rgba(31,29,24,0.6)]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="sr-only">Describe your trip</span>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) submit(e)
              }}
              rows={2}
              placeholder="3-day trip to Jaipur under ₹25,000, love heritage sites, street food and local markets"
              className="w-full resize-none rounded-xl bg-transparent px-3 py-2.5 text-sm leading-relaxed text-ink outline-none placeholder:text-muted/70"
            />
          </label>
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="flex items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-cream transition hover:bg-clay disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-cream/30 border-t-cream" />
                Planning
              </>
            ) : (
              <>Plan my trip</>
            )}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line/70 px-2 pt-2 pb-1">
          <span className="px-1 text-[10px] uppercase tracking-[0.14em] text-muted">Quick fill</span>
          {DEMOS.map((demo) => (
            <button
              key={demo.label}
              type="button"
              onClick={() => setPrompt(demo.prompt)}
              className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted transition hover:border-clay/40 hover:text-clay"
            >
              {demo.label}
            </button>
          ))}
        </div>
      </form>
      <p className="mt-3 text-center text-[11px] text-muted">
        One prompt for destination, dates, budget, group size and preferences. Press Enter to start.
      </p>
    </div>
  )
}
