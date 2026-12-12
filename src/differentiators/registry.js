import WeatherReroute from './WeatherReroute.jsx'
import SplitBill from './SplitBill.jsx'

/**
 * === DIFFERENTIATOR SLOT ===
 * Add an entry here to mount a new module in the Labs tab.
 * A module receives { plan, booking, onReroute, rerouting } and owns its own state.
 * Nothing else in the app needs to change.
 */
export const differentiators = [
  {
    id: 'weather-reroute',
    name: 'Weather & crowd re-routing',
    blurb: 'Change the plan when it rains or a sight gets crowded.',
    tag: 'Server hook',
    component: WeatherReroute,
  },
  {
    id: 'split-bill',
    name: 'Group split-bill tracker',
    blurb: 'Split the trip, add shared extras, see who pays whom.',
    tag: 'Client hook',
    component: SplitBill,
  },
]
