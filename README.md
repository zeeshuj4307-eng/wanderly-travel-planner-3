# Wanderly — AI travel planning + booking simulator

One prompt bar builds a full trip: hotels ranked by sightseeing proximity, a timed day-by-day
itinerary, and a one-click simulated booking for travel and stay. It runs fully offline with
realistic mock inventory. A Gemini key is optional.

## Stack

- **React 19 + Vite 8 + Tailwind CSS 4** for the interface
- **Node + Express** for the planning, proximity, booking and AI endpoints
- **No database, no paid API, no auth.** Data lives in one readable file.

## Run it (under 10 minutes)

```bash
npm install
npm run dev
```

Open **http://127.0.0.1:5173**.

The API starts on `http://127.0.0.1:8787`. Vite proxies `/api` to it, so one URL is enough.

Production mode:

```bash
npm run build
npm start
```

Open **http://127.0.0.1:8787**. The API serves the built app from the same port.

### Requirements

- Node 20 or newer (tested on Node 26)
- Nothing else. No Docker, no database, no key.

### Optional Gemini notes

```bash
cp .env.example .env
# put your key in .env
```

```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.0-flash
```

Restart the API. The badge in the header changes from **Offline engine** to **Gemini notes on**.
If the request fails, the offline notes are used and the app keeps working.

## What each part does

### 1. Natural language input

`server/engine/parse.js` reads the prompt for:

| Field | Examples it understands |
| --- | --- |
| Destination | `Jaipur`, `Pink City`, `Goa`, `Manali`, or any unknown place (generic template) |
| Days | `3-day`, `4 days`, `5 nights`, `weekend` |
| Budget | `₹25,000`, `under 30000`, `₹1.2 lakh`, `45k` |
| Group | `for 2`, `4 friends`, `family of 5`, `couple`, `solo`, `2 adults + 1 child` |
| Origin | `from Mumbai`, `from Delhi` (default Delhi) |
| Dates | `12 Jan`, `January 12`, `in March` (next occurrence) |
| Preferences | heritage, street food, markets, beaches, mountains, adventure, temples, nightlife, nature, art |

The quick-fill chips above the prompt load working demo prompts.

### 2. Proximity hotel engine

`server/engine/geo.js` and `server/engine/plan.js`:

1. Pick the sights that match the preferences and the number of days.
2. Score **every hotel** against the planned sights, restaurant pool and markets.
3. Rank, keep the top 4, then re-score those four against the actual itinerary stops.

Score formula:

```
avgKm        = mean(haversine distance from hotel to each planned stop)
avgMinutes   = mean(city ride estimate at 16 km/h + 5 min wait)
score        = clamp(100 − 8 × avgKm − 5 × max(0, avgKm − 6), 20, 98)
```

The auto-pick is the highest-scoring hotel whose stay fits about half the trip budget. If no hotel
fits, it takes the closest one. All four stay swappable in the booking step, and each card shows
avg km, avg ride time, farthest stop, nightly price, stay total and a stay-budget warning. The map
draws the hotel as the hub with one dashed spoke per planned stop, coloured by day.

> Coordinates are real. The map is a schematic SVG, so it needs no tile server and works offline.

### 3. Itinerary

`server/engine/itinerary.js` builds the day plans:

- arrival transfer, breakfast café, one or two sights, lunch, market, dinner
- a named signature dish at every meal
- what to buy at every market
- a transit row between consecutive stops with mode, duration, km and group cost
- per-day and whole-trip totals for sights, food and rides

Restaurants and markets are chosen by shortest distance from the previous stop and are not repeated.

### 4. Booking simulator

`server/engine/transport.js` creates 3 flight and up to 2 train options each way. The best-fit leg
is scored on fare + duration × 7 + an awkward-hour penalty. `server/engine/book.js` then:

- takes the chosen outbound, return and hotel
- issues flight PNRs (6 characters), train PNRs (10 digits) and a hotel voucher code
- assigns seats and berths to each traveller
- adds GST and a simulated booking fee
- returns a consolidated expense list and a payment id

Everything is simulated. No payment is taken, and no PNR is valid for travel.

### 5. Differentiator slot

Two working plugins are mounted in the **Labs** tab:

| Plugin | File | Type |
| --- | --- | --- |
| Weather & crowd re-routing | `server/engine/reroute.js` | server hook, `POST /api/reroute` |
| Group split-bill tracker | `src/differentiators/SplitBill.jsx` | client plugin with `localStorage` |

Add a client plugin in three small steps:

1. Create `src/differentiators/MyFeature.jsx`. It receives `{ plan, booking, onReroute, rerouting }`.
2. Import it in `src/differentiators/registry.js`.
3. Add `{ id, name, blurb, tag, component }` to the `differentiators` array.

It appears in the Labs tab. Nothing else changes.

Replace the rain/crowd rules inside `reroutePlan()` with a live weather or crowd feed; the planner,
UI and totals keep working because the function returns the same plan shape.

## Project structure

```
.
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── README.md
├── server
│   ├── index.js                 Express API + static build in production
│   ├── data
│   │   └── destinations.js      Hotels, sights, restaurants, markets, origins
│   └── engine
│       ├── parse.js             Prompt → structured trip
│       ├── geo.js               Distance, ride estimate, proximity score
│       ├── plan.js              Orchestrates the whole plan
│       ├── itinerary.js         Day/time slots, meals, markets, transit
│       ├── transport.js         Flight and train options + best-fit pick
│       ├── book.js              Simulated booking, PNRs, vouchers, expenses
│       ├── reroute.js           Differentiator hook: rain/crowd re-plan
│       └── ai.js                Offline notes + optional Gemini enrichment
├── src
│   ├── main.jsx
│   ├── App.jsx                  Tabs, state, plan/booking calls
│   ├── index.css                Tailwind theme (sand, clay, moss palette)
│   ├── lib
│   │   ├── api.js
│   │   └── format.js            Money, dates, estimate, download summary
│   ├── components
│   │   ├── Header.jsx
│   │   ├── PromptBar.jsx        Prompt + demo quick-fill chips
│   │   ├── Overview.jsx
│   │   ├── ProximityMap.jsx     Offline SVG route cluster
│   │   ├── HotelProximity.jsx   Ranked hotel cards + score bars
│   │   ├── Itinerary.jsx        Day timeline
│   │   ├── BookingPanel.jsx     Swap legs → auto-book → tickets
│   │   └── Labs.jsx
│   └── differentiators
│       ├── registry.js          === DIFFERENTIATOR SLOT ===
│       ├── WeatherReroute.jsx
│       └── SplitBill.jsx
└── integrations
    └── gemini-crewai-travelplanner   Original zip, kept as reference
```

## API

| Method | Path | Body | Result |
| --- | --- | --- | --- |
| GET | `/api/health` | — | status, AI mode, known cities |
| POST | `/api/plan` | `{ prompt }` | full plan |
| POST | `/api/reroute` | `{ plan, mode: "rain" \| "crowd" }` | changed plan |
| POST | `/api/book` | `{ plan, selection }` | confirmed booking |

Example:

```bash
curl -s http://127.0.0.1:8787/api/plan \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"3-day trip to Jaipur under ₹25,000, heritage, street food and markets"}'
```

## Add a city

Copy one block in `server/data/destinations.js` and edit:

- `aliases` (what a user may type)
- `attractions`, `restaurants`, `markets` with `lat`/`lng`
- `hotels` with `price` per night
- `costFactor` and `mealBase` for local prices

Unknown cities still work through `genericDestination()`, which clearly labels itself as a template.

## Notes and limits

- Inventory is static mock data for 4 cities (Jaipur, Udaipur, Goa, Manali) plus a generic fallback.
- Travel prices are distance-based estimates, not live fares.
- The arrival time on day 1 assumes a morning arrival. Swap to a later leg and keep the first
  afternoon free if needed.
- Swapping the hotel changes the booking, not the fixed itinerary slots.

See [integrations/INTEGRATION.md](integrations/INTEGRATION.md) for how the original Gemini + CrewAI
project was reused.
