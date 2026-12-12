async function post(path, body) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'The planner could not answer. Is the API running?')
  return data
}

export const api = {
  health: () => fetch('/api/health').then((r) => r.json()),
  plan: (prompt) => post('/api/plan', { prompt }),
  reroute: (plan, mode) => post('/api/reroute', { plan, mode }),
  book: (plan, selection) => post('/api/book', { plan, selection }),
}
