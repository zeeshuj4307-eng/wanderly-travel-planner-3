import os
import asyncio
import logging
from functools import lru_cache
from datetime import datetime
from typing import List, Optional, Any

import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from serpapi import GoogleSearch
from crewai import Agent, Task, Crew, Process, LLM

# Load .env from this folder, then the current working directory.
load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))
load_dotenv()

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"), format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


def required_env(name: str) -> str:
    """Read a setting that must exist. Never fall back to a placeholder."""
    value = os.getenv(name, "").strip()
    if not value:
        raise RuntimeError(
            f"Missing required setting {name}. Add it to the .env file next to this script, or export it."
        )
    return value


# ==============================================
# ⚙️ Configuration (all from environment)
# ==============================================
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip() or os.getenv("GOOGLE_API_KEY", "").strip()
SERP_API_KEY = required_env("SERP_API_KEY")
GEMINI_MODEL = required_env("GEMINI_MODEL")

SERP_CURRENCY = os.getenv("SERP_CURRENCY", "USD")
SERP_LANGUAGE = os.getenv("SERP_LANGUAGE", "en")
SERP_COUNTRY = os.getenv("SERP_COUNTRY", "us")
SERP_TIMEOUT = float(os.getenv("SERP_TIMEOUT", "120"))

FLIGHT_MAX_OPTIONS = int(os.getenv("FLIGHT_MAX_OPTIONS", "6"))
HOTEL_MAX_OPTIONS = int(os.getenv("HOTEL_MAX_OPTIONS", "12"))
HOTEL_MIN_RATING = os.getenv("HOTEL_MIN_RATING")      # optional, e.g. 8
HOTEL_SORT_BY = os.getenv("HOTEL_SORT_BY")            # optional, e.g. 3

API_HOST = os.getenv("API_HOST", "127.0.0.1")
API_PORT = int(os.getenv("API_PORT", "8000"))

if not GEMINI_API_KEY:
    raise RuntimeError(
        "Missing GEMINI_API_KEY (or GOOGLE_API_KEY). Add it to the .env file next to this script."
    )


# ==============================================
# 🤖 Initialize Google Gemini AI (LLM)
# ==============================================
@lru_cache(maxsize=1)
def initialize_llm():
    """Create one cached LLM instance. The model, provider and key come from env."""
    return LLM(
        model=f"gemini/{GEMINI_MODEL}",
        api_key=GEMINI_API_KEY,
    )


# ==============================================
# 📝 Pydantic Models
# ==============================================
class FlightRequest(BaseModel):
    origin: str
    destination: str
    outbound_date: str
    return_date: str


class HotelRequest(BaseModel):
    location: str
    check_in_date: str
    check_out_date: str


class CompleteRequest(BaseModel):
    flight_request: FlightRequest
    hotel_request: Optional[HotelRequest] = None


class ItineraryRequest(BaseModel):
    destination: str
    check_in_date: str
    check_out_date: str
    flights: str
    hotels: str


class FlightInfo(BaseModel):
    airline: str
    price: str
    duration: str
    stops: str
    departure: str
    arrival: str
    travel_class: str
    return_date: str
    airline_logo: str


class HotelInfo(BaseModel):
    name: str
    price: str
    rating: float
    location: str
    link: str


class AIResponse(BaseModel):
    flights: List[FlightInfo] = []
    hotels: List[HotelInfo] = []
    ai_flight_recommendation: str = ""
    ai_hotel_recommendation: str = ""
    itinerary: str = ""


app = FastAPI(title="Travel Planning API", version="1.2.0")


# ==============================================
# 🛫 SerpAPI helpers
# ==============================================
async def run_search(params: dict) -> dict:
    """Run any SerpAPI engine in a worker thread and return its JSON dict."""
    params = {k: v for k, v in params.items() if v is not None}
    try:
        return await asyncio.to_thread(lambda: GoogleSearch(params).get_dict())
    except Exception as exc:
        logger.exception("SerpAPI search error: %s", exc)
        raise HTTPException(status_code=502, detail=f"Search API error: {exc}") from exc


def normalize_date(value: str, field: str) -> str:
    """Accept YYYY-MM-DD (and MM/DD/YYYY from some UIs) and return YYYY-MM-DD."""
    value = value.strip().replace("/", "-")
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%m-%d-%Y"):
        try:
            return datetime.strptime(value, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    raise HTTPException(status_code=400, detail=f"{field} must be a date like YYYY-MM-DD")


def flight_params(req: FlightRequest) -> dict:
    return {
        "api_key": SERP_API_KEY,
        "engine": "google_flights",
        "hl": SERP_LANGUAGE,
        "gl": SERP_COUNTRY,
        "departure_id": req.origin.strip().upper(),
        "arrival_id": req.destination.strip().upper(),
        "outbound_date": normalize_date(req.outbound_date, "outbound_date"),
        "return_date": normalize_date(req.return_date, "return_date"),
        "currency": SERP_CURRENCY,
        "timeout": SERP_TIMEOUT,
    }


def hotel_params(req: HotelRequest) -> dict:
    params = {
        "api_key": SERP_API_KEY,
        "engine": "google_hotels",
        "q": req.location.strip(),
        "hl": SERP_LANGUAGE,
        "gl": SERP_COUNTRY,
        "check_in_date": normalize_date(req.check_in_date, "check_in_date"),
        "check_out_date": normalize_date(req.check_out_date, "check_out_date"),
        "currency": SERP_CURRENCY,
        "timeout": SERP_TIMEOUT,
    }
    if HOTEL_SORT_BY:
        params["sort_by"] = int(HOTEL_SORT_BY)
    if HOTEL_MIN_RATING:
        params["rating"] = int(HOTEL_MIN_RATING)
    return params


async def search_flights(req: FlightRequest):
    logger.info("Searching flights: %s -> %s on %s", req.origin, req.destination, req.outbound_date)
    results = await run_search(flight_params(req))

    if "error" in results:
        logger.error("Flight search error: %s", results["error"])
        return {"error": results["error"]}

    # Some routes return only "other_flights". Use both, best first.
    options = list(results.get("best_flights") or []) + list(results.get("other_flights") or [])
    if not options:
        logger.warning("No flights found in search results")
        return []

    formatted = []
    for flight in options:
        legs = flight.get("flights") or []
        if not legs:
            continue
        first = legs[0]
        dep = first.get("departure_airport", {}) or {}
        arr = first.get("arrival_airport", {}) or {}
        duration_min = flight.get("total_duration")
        formatted.append(
            FlightInfo(
                airline=first.get("airline", ""),
                price=str(flight.get("price"))
                if flight.get("price") is not None
                else "",
                duration=f"{duration_min} min" if duration_min else "",
                stops="Nonstop" if len(legs) == 1 else f"{len(legs) - 1} stop(s)",
                departure=f"{dep.get('name', '')} ({dep.get('id', '')}) at {dep.get('time', '')}".strip(),
                arrival=f"{arr.get('name', '')} ({arr.get('id', '')}) at {arr.get('time', '')}".strip(),
                travel_class=first.get("travel_class", ""),
                return_date=normalize_date(req.return_date, "return_date"),
                airline_logo=first.get("airline_logo", ""),
            )
        )
        if len(formatted) >= FLIGHT_MAX_OPTIONS:
            break

    logger.info("Found %s flights", len(formatted))
    return formatted


async def search_hotels(req: HotelRequest):
    logger.info("Searching hotels for: %s", req.location)
    results = await run_search(hotel_params(req))

    if "error" in results:
        logger.error("Hotel search error: %s", results["error"])
        return {"error": results["error"]}

    properties = results.get("properties") or []
    if not properties:
        logger.warning("No hotels found in search results")
        return []

    formatted = []
    for hotel in properties:
        try:
            rate = hotel.get("rate_per_night") or {}
            price_value = rate.get("extracted_lowest")
            if price_value in (None, ""):
                # Fall back to the displayed price text with any currency symbol removed.
                raw = str(rate.get("lowest") or rate.get("display_price") or "")
                price_value = "".join(ch for ch in raw if ch.isdigit() or ch == ".")
            if price_value in (None, ""):
                logger.warning("No nightly price for %s, skipping", hotel.get("name"))
                continue
            formatted.append(
                HotelInfo(
                    name=hotel.get("name", ""),
                    price=str(price_value),
                    rating=float(hotel.get("overall_rating") or 0.0),
                    location=(hotel.get("location") or hotel.get("neighborhood") or hotel.get("hotel_class") or req.location),
                    link=hotel.get("link", ""),
                )
            )
        except Exception as exc:
            logger.warning("Skipping hotel with bad data: %s", exc)
        if len(formatted) >= HOTEL_MAX_OPTIONS:
            break

    logger.info("Found %s hotels", len(formatted))
    return formatted


# ==============================================
# 🔄 Format data for the AI
# ==============================================
def format_travel_data(data_type: str, data) -> str:
    if not data:
        return f"No {data_type} available."

    if data_type == "flights":
        lines = ["Available flight options:", ""]
        for i, flight in enumerate(data, start=1):
            lines += [
                f"Flight {i}:",
                f"Airline: {flight.airline}",
                f"Price: {flight.price} {SERP_CURRENCY}",
                f"Duration: {flight.duration}",
                f"Stops: {flight.stops}",
                f"Departure: {flight.departure}",
                f"Arrival: {flight.arrival}",
                f"Class: {flight.travel_class}",
                "",
            ]
    elif data_type == "hotels":
        lines = ["Available hotel options:", ""]
        for i, hotel in enumerate(data, start=1):
            lines += [
                f"Hotel {i}:",
                f"Name: {hotel.name}",
                f"Price per night: {hotel.price} {SERP_CURRENCY}",
                f"Rating: {hotel.rating}",
                f"Location: {hotel.location}",
                f"Link: {hotel.link}",
                "",
            ]
    else:
        return "Invalid data type."

    return "\n".join(lines).strip()


def crew_text(result: Any) -> str:
    """Read text from any CrewAI result version."""
    if result is None:
        return ""
    for attr in ("raw", "output"):
        value = getattr(result, attr, None)
        if isinstance(value, str) and value.strip():
            return value
    outputs = getattr(result, "outputs", None)
    if outputs:
        return str(outputs[0])
    return str(result)


# ==============================================
# 🧠 AI analysis
# ==============================================
async def get_ai_recommendation(data_type: str, formatted_data: str) -> str:
    logger.info("Getting %s analysis from AI (%s)", data_type, GEMINI_MODEL)
    llm_model = initialize_llm()

    if data_type == "flights":
        role = "AI Flight Analyst"
        goal = "Analyze flight options and recommend the best one by price, duration, stops and comfort."
        backstory = "AI expert that compares flight options on several factors."
        description = (
            "Recommend the best flight from the options below. Explain the choice under these headings: "
            "Price, Duration, Stops, Travel Class. Do not repeat the flight table."
        )
    elif data_type == "hotels":
        role = "AI Hotel Analyst"
        goal = "Analyze hotel options and recommend the best one by price, rating, location and amenities."
        backstory = "AI expert that compares hotel options on several factors."
        description = (
            "Recommend the best hotel from the options below. Explain the choice under these headings: "
            "Price, Rating, Location, Amenities. Compare against the other options."
        )
    else:
        raise ValueError("Invalid data type for AI recommendation")

    agent = Agent(role=role, goal=goal, backstory=backstory, llm=llm_model, verbose=False)
    task = Task(
        description=f"{description}\n\nData to analyze:\n{formatted_data}",
        agent=agent,
        expected_output=f"A structured recommendation that explains the best {data_type} choice.",
    )
    crew = Crew(agents=[agent], tasks=[task], process=Process.sequential, verbose=False)

    try:
        result = await asyncio.to_thread(crew.kickoff)
        return crew_text(result)
    except Exception as exc:
        logger.exception("Error in AI %s analysis: %s", data_type, exc)
        return f"Unable to generate {data_type} recommendation due to an error."


async def generate_itinerary(
    destination: str, flights_text: str, hotels_text: str, check_in_date: str, check_out_date: str
) -> str:
    try:
        check_in = datetime.strptime(normalize_date(check_in_date, "check_in_date"), "%Y-%m-%d")
        check_out = datetime.strptime(normalize_date(check_out_date, "check_out_date"), "%Y-%m-%d")
        days = (check_out - check_in).days

        agent = Agent(
            role="AI Travel Planner",
            goal="Create a detailed day-by-day itinerary from the flight and hotel details.",
            backstory="AI travel expert that plans sightseeing, meals and local transport.",
            llm=initialize_llm(),
            verbose=False,
        )
        task = Task(
            description=(
                f"Create a {days}-day itinerary for {destination} ({check_in_date} to {check_out_date}).\n\n"
                f"Flight details:\n{flights_text}\n\nHotel details:\n{hotels_text}\n\n"
                "Include: arrival and departure times, hotel check-in and check-out, day-by-day activities "
                "with visit times, restaurant picks for each meal, and local transport tips. "
                "Use markdown headings and bullet points."
            ),
            agent=agent,
            expected_output="A day-by-day itinerary in markdown with flights, hotel and activities.",
        )
        crew = Crew(agents=[agent], tasks=[task], process=Process.sequential, verbose=False)
        result = await asyncio.to_thread(crew.kickoff)
        return crew_text(result)
    except Exception as exc:
        logger.exception("Error generating itinerary: %s", exc)
        return "Unable to generate itinerary due to an error. Please try again later."


# ==============================================
# 🚀 Endpoints
# ==============================================
@app.get("/health")
async def health():
    return {
        "status": "ok",
        "serpapi_configured": bool(SERP_API_KEY),
        "gemini_configured": bool(GEMINI_API_KEY),
        "model": GEMINI_MODEL,
        "currency": SERP_CURRENCY,
    }


@app.post("/search_flights/", response_model=AIResponse)
async def get_flight_recommendations(flight_request: FlightRequest):
    try:
        flights = await search_flights(flight_request)
        if isinstance(flights, dict) and "error" in flights:
            raise HTTPException(status_code=400, detail=flights["error"])
        if not flights:
            raise HTTPException(status_code=404, detail="No flights found")

        recommendation = await get_ai_recommendation("flights", format_travel_data("flights", flights))
        return AIResponse(flights=flights, ai_flight_recommendation=recommendation)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Flight search endpoint error: %s", exc)
        raise HTTPException(status_code=500, detail=f"Flight search error: {exc}") from exc


@app.post("/search_hotels/", response_model=AIResponse)
async def get_hotel_recommendations(hotel_request: HotelRequest):
    try:
        hotels = await search_hotels(hotel_request)
        if isinstance(hotels, dict) and "error" in hotels:
            raise HTTPException(status_code=400, detail=hotels["error"])
        if not hotels:
            raise HTTPException(status_code=404, detail="No hotels found")

        recommendation = await get_ai_recommendation("hotels", format_travel_data("hotels", hotels))
        return AIResponse(hotels=hotels, ai_hotel_recommendation=recommendation)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Hotel search endpoint error: %s", exc)
        raise HTTPException(status_code=500, detail=f"Hotel search error: {exc}") from exc


@app.post("/complete_search/", response_model=AIResponse)
async def complete_travel_search(payload: CompleteRequest):
    """Search flights and hotels at the same time, then build the itinerary."""
    flight_request = payload.flight_request
    hotel_request = payload.hotel_request or HotelRequest(
        location=flight_request.destination,
        check_in_date=flight_request.outbound_date,
        check_out_date=flight_request.return_date,
    )

    flight_results, hotel_results = await asyncio.gather(
        get_flight_recommendations(flight_request),
        get_hotel_recommendations(hotel_request),
        return_exceptions=True,
    )

    if isinstance(flight_results, Exception):
        logger.error("Flight search failed: %s", flight_results)
        flight_results = AIResponse(ai_flight_recommendation="Could not retrieve flights.")
    if isinstance(hotel_results, Exception):
        logger.error("Hotel search failed: %s", hotel_results)
        hotel_results = AIResponse(ai_hotel_recommendation="Could not retrieve hotels.")

    itinerary = ""
    if flight_results.flights and hotel_results.hotels:
        itinerary = await generate_itinerary(
            destination=flight_request.destination,
            flights_text=format_travel_data("flights", flight_results.flights),
            hotels_text=format_travel_data("hotels", hotel_results.hotels),
            check_in_date=flight_request.outbound_date,
            check_out_date=flight_request.return_date,
        )

    return AIResponse(
        flights=flight_results.flights,
        hotels=hotel_results.hotels,
        ai_flight_recommendation=flight_results.ai_flight_recommendation,
        ai_hotel_recommendation=hotel_results.ai_hotel_recommendation,
        itinerary=itinerary,
    )


@app.post("/generate_itinerary/", response_model=AIResponse)
async def get_itinerary(itinerary_request: ItineraryRequest):
    try:
        itinerary = await generate_itinerary(
            destination=itinerary_request.destination,
            flights_text=itinerary_request.flights,
            hotels_text=itinerary_request.hotels,
            check_in_date=itinerary_request.check_in_date,
            check_out_date=itinerary_request.check_out_date,
        )
        return AIResponse(itinerary=itinerary)
    except Exception as exc:
        logger.exception("Itinerary generation error: %s", exc)
        raise HTTPException(status_code=500, detail=f"Itinerary generation error: {exc}") from exc


if __name__ == "__main__":
    logger.info("Starting Travel Planning API on %s:%s", API_HOST, API_PORT)
    logger.info("Gemini model: %s | SerpAPI currency: %s", GEMINI_MODEL, SERP_CURRENCY)
    uvicorn.run(app, host=API_HOST, port=API_PORT)
