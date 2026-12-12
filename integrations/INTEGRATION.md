# Integration note: Gemini + CrewAI travel planner

Source: `gemini-crewai-travelplanner-main.zip` from
`Z:\New folder (4)\gemini-crewai-travelplanner-main.zip`.
The extracted original is kept untouched in this folder as reference.

## What the original does

| File | Role |
| --- | --- |
| `gemini2_travel_v2.py` | FastAPI + CrewAI backend. SerpAPI for flights/hotels, Gemini 2.0 as the LLM, three agents: Flight Analyst, Hotel Analyst, Travel Planner. |
| `gemini2_travel_v2_frontend.py` | Streamlit UI with airport codes, dates, tabs for flights/hotels/itinerary. |
| `requirements.txt` | FastAPI, CrewAI, Streamlit, google-search-results, google-generativeai. |

It needs a SerpAPI key and a Gemini key to do anything. It has no proximity scoring, no
booking flow, no offline mode, and no modular plug-in slot.

## What was reused in Wanderly

1. **Agent roles and instructions.** The Flight Analyst, Hotel Analyst and Travel Planner prompts
   are condensed into one JSON-returning prompt in `server/engine/ai.js`. It keeps the original
   reasoning structure: price, duration, stops/comfort for travel; price, rating, location,
   amenities for the hotel; a day-wise plan for the itinerary.
2. **Gemini model choice.** `gemini-2.0-flash` via the Gemini REST endpoint. No SDK is added; the
   server uses plain `fetch`. The key is optional and read from `.env`.
3. **LLM writes only the notes.** The original let the LLM invent the whole itinerary. Wanderly
   computes the plan deterministically and lets Gemini rewrite the summary, hotel reasoning,
   transport reasoning and one-line day notes. A malformed or failed Gemini response falls back to
   the offline notes, so the app never breaks.
4. **Visual language.** The warm, card-based layout and the emoji-led day sections follow the
   original Streamlit tabs, now rebuilt in React + Tailwind.

## What was replaced, and why

| Original | Wanderly | Reason |
| --- | --- | --- |
| SerpAPI Google Flights/Hotels | `server/engine/transport.js` + `server/data/destinations.js` | No paid key. Distance-based fares and real coordinates give plausible, instant results offline. |
| CrewAI multi-agent loop | `createPlan()` pipeline + optional single Gemini call | CrewAI adds 100+ Python packages and slow cold starts. The plan must load in under a second and run on Node only. |
| Streamlit UI | React + Vite + Tailwind | The requested stack, and it gives a real booking flow and a custom map. |
| Free-text itinerary | Structured slots with coords, dish, buy-list, transit time/cost | Needed for the proximity score, the map and the expense summary. |

## If you want the original CrewAI backend back

The original still runs on its own:

```bash
cd integrations/gemini-crewai-travelplanner
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
# set GOOGLE_API_KEY and SERP_API_KEY, then
python gemini2_travel_v2.py        # API on :8000
python gemini2_travel_v2_frontend.py  # Streamlit on :8501
```

It is not started by `npm run dev`, and Wanderly does not depend on it. To call it from Wanderly,
add a proxy in `vite.config.js` and read `SERP_API_KEY` yourself. Keep in mind that the original
has no proximity ranking or booking step to merge into.

## Files added by the integration

- `server/engine/ai.js` — ported agent roles, offline notes, optional Gemini call
- `README.md` — full setup, API and extension guide
- `server/engine/*` — planner, proximity, itinerary, booking, re-route
- `src/differentiators/*` — plug-in slot
