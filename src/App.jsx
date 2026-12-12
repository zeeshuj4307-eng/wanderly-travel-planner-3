import { useState } from 'react'
import Header from './components/Header.jsx'
import PromptBar from './components/PromptBar.jsx'
import Overview from './components/Overview.jsx'
import HotelProximity from './components/HotelProximity.jsx'
import Itinerary from './components/Itinerary.jsx'
import BookingPanel from './components/BookingPanel.jsx'
import Labs from './components/Labs.jsx'
import { api } from './lib/api.js'
import { dateRange, downloadBooking } from './lib/format.js'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'hotels', label: 'Stay & map' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'booking', label: 'Book trip' },
  { id: 'labs', label: 'Labs' },
]

const LOADING_STEPS = [
  'Reading destination, dates and budget',
  'Scoring hotels by sightseeing proximity',
  'Building the day-by-day plan',
  'Checking fares and auto-booking options',
]

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export default function App() {
  const [plan, setPlan] = useState(null)
  const [selection, setSelection] = useState(null)
  const [booking, setBooking] = useState(null)
  const [tab, setTab] = useState('overview')
  const [loading, setLoading] = useState(false)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [rerouting, setRerouting] = useState(null)
  const [error, setError] = useState('')

  async function handlePlan(prompt) {
    setLoading(true)
    setError('')
    setBooking(null)
    try {
      const [result] = await Promise.all([api.plan(prompt), wait(700)])
      setPlan(result.plan)
      setSelection({
        outbound: result.plan.transport.recommended.outbound,
        return: result.plan.transport.recommended.return,
        hotel: result.plan.selectedHotelId,
      })
      setTab('overview')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function changeTab(next) {
    setTab(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function updateSelection(patch) {
    setSelection((current) => ({ ...current, ...patch }))
    setBooking(null)
  }

  function reset() {
    setPlan(null)
    setSelection(null)
    setBooking(null)
    setTab('overview')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleBook() {
    if (!plan || !selection) return
    setBookingLoading(true)
    setError('')
    try {
      const [result] = await Promise.all([
        api.book(plan, { ...selection, travellers: undefined }),
        wait(1600),
      ])
      setBooking(result.booking)
      changeTab('booking')
    } catch (err) {
      setError(err.message)
    } finally {
      setBookingLoading(false)
    }
  }

  async function handleReroute(mode) {
    if (!plan) return
    setRerouting(mode)
    setError('')
    try {
      const result = await api.reroute(plan, mode)
      setPlan(result.plan)
      setBooking(null)
      changeTab('itinerary')
    } catch (err) {
      setError(err.message)
    } finally {
      setRerouting(null)
    }
  }

  return (
    <div className="min-h-screen">
      <Header plan={plan} onReset={reset} />

      {!plan && !loading && (
        <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <section className="mx-auto max-w-3xl pb-8 pt-12 text-center sm:pt-16">
            <p className="text-[11px] uppercase tracking-[0.22em] text-clay">Plan · score · book</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.08] tracking-tight sm:text-5xl">
              One prompt.
              <br className="sm:hidden" /> A whole trip, booked.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted">
              Describe the trip in plain words. Wanderly ranks hotels by how close they sit to your actual
              sightseeing, builds a timed plan with food and markets, then books a simulated flight, train and stay in
              one click.
            </p>
          </section>

          <PromptBar onSubmit={handlePlan} loading={loading} />

          <section className="mx-auto mt-10 grid max-w-4xl gap-3 sm:grid-cols-3">
            {[
              ['Proximity stays', 'Hotels ranked by average distance and ride time to every planned stop.'],
              ['Real day plans', 'Timed sights, named dishes and markets, plus each ride and fare.'],
              ['One-click booking', 'Best-fit travel legs and stay, confirmed with mock PNRs and a voucher.'],
            ].map(([title, copy]) => (
              <div key={title} className="card p-4">
                <p className="font-display text-base">{title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">{copy}</p>
              </div>
            ))}
          </section>

          <p className="mt-10 text-center text-[10px] leading-relaxed text-muted">
            Works offline with realistic mock inventory. Add a Gemini key in <code>.env</code> for AI-written notes.
          </p>
        </main>
      )}

      {loading && (
        <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="card p-6">
            <div className="flex items-center gap-3">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-clay" />
              <div>
                <p className="font-display text-xl">Building your trip</p>
                <p className="text-[11px] text-muted">Usually under a second. Gemini notes can take a little longer.</p>
              </div>
            </div>
            <ul className="mt-5 space-y-2">
              {LOADING_STEPS.map((step, index) => (
                <li key={step} className="flex items-center gap-2 text-xs text-muted">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-clay"
                    style={{ opacity: 1 - index * 0.18, animation: `pulse 1.2s ${index * 0.2}s infinite` }}
                  />
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </main>
      )}

      {plan && (
        <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="flex flex-col gap-3 pb-5 pt-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                {plan.destination.name} · {plan.query.groupSize} {plan.query.groupSize === 1 ? 'traveller' : 'travellers'} ·{' '}
                {dateRange(plan.query.startDate, plan.query.endDate)}
              </p>
              <h1 className="mt-1 font-display text-2xl leading-tight sm:text-3xl">
                Your {plan.query.days}-day {plan.destination.name} plan
              </h1>
            </div>
            <p className="max-w-xs text-[11px] leading-relaxed text-muted sm:text-right">
              Prompt: “{plan.query.raw}”
            </p>
          </div>

          <div className="sticky top-0 z-20 -mx-4 mb-5 border-y border-line/80 bg-cream/85 px-4 backdrop-blur sm:-mx-6 sm:px-6">
            <nav className="flex gap-1 overflow-x-auto py-2">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => changeTab(item.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    tab === item.id ? 'bg-ink text-cream' : 'text-muted hover:bg-paper hover:text-ink'
                  }`}
                >
                  {item.label}
                  {item.id === 'booking' && booking && <span className="ml-1 text-moss">●</span>}
                </button>
              ))}
            </nav>
          </div>

          {error && (
            <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-clay/40 bg-clay-soft/60 px-4 py-3">
              <p className="text-xs text-clay">
                {error}
                {error.includes('API') && (
                  <span className="ml-1 text-clay/80">Start it with <code>npm run dev</code>.</span>
                )}
              </p>
              <button onClick={() => setError('')} className="text-xs text-clay/70 hover:text-clay">
                ×
              </button>
            </div>
          )}

          {tab === 'overview' && <Overview plan={plan} selection={selection} onGoTo={changeTab} />}
          {tab === 'hotels' && (
            <HotelProximity plan={plan} selection={selection} onSelectHotel={(hotelId) => updateSelection({ hotel: hotelId })} />
          )}
          {tab === 'itinerary' && <Itinerary plan={plan} />}
          {tab === 'booking' && (
            <BookingPanel
              plan={plan}
              selection={selection}
              onSelect={updateSelection}
              booking={booking}
              onBook={handleBook}
              bookingLoading={bookingLoading}
              onEdit={() => setBooking(null)}
              onDownload={() => downloadBooking(plan, booking)}
            />
          )}
          {tab === 'labs' && (
            <Labs plan={plan} booking={booking} onReroute={handleReroute} rerouting={rerouting} />
          )}
        </main>
      )}

      <footer className="border-t border-line/70 py-6">
        <p className="mx-auto max-w-6xl px-4 text-[10px] leading-relaxed text-muted sm:px-6">
          Wanderly is a local demo. Hotel, flight, train and booking data is realistic mock inventory, and every PNR,
          voucher and payment id is simulated. No real reservation is made.
        </p>
      </footer>
    </div>
  )
}
