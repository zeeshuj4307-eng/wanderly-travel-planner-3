import { useEffect, useMemo, useState } from 'react'
import { inr } from '../lib/format.js'

/**
 * === DIFFERENTIATOR HOOK ===
 * Small self-contained feature. It reads the plan, keeps its own state in localStorage
 * and never touches the booking engine. Copy this file to add another module.
 */
export default function SplitBill({ plan, booking }) {
  const tripTotal = booking?.total || plan.budget.total
  const storageKey = `wanderly:split:${plan.id}`
  const defaultMembers = useMemo(
    () => Array.from({ length: plan.query.groupSize }, (_, i) => `Traveller ${i + 1}`),
    [plan.query.groupSize],
  )

  const [members, setMembers] = useState(defaultMembers)
  const [extras, setExtras] = useState([])
  const [newMember, setNewMember] = useState('')
  const [draft, setDraft] = useState({ label: '', amount: '', payer: defaultMembers[0] })

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
      if (saved) {
        setMembers(saved.members?.length ? saved.members : defaultMembers)
        setExtras(saved.extras || [])
        return
      }
    } catch {
      /* ignore bad local data */
    }
    setMembers(defaultMembers)
    setExtras([])
  }, [storageKey, defaultMembers])

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify({ members, extras }))
  }, [storageKey, members, extras])

  const rows = useMemo(
    () => [
      { id: 'trip', label: 'Planned trip cost', amount: tripTotal, payer: members[0], shared: true },
      ...extras.map((e) => ({ ...e, shared: false })),
    ],
    [tripTotal, extras, members],
  )

  const total = rows.reduce((sum, r) => sum + Number(r.amount || 0), 0)
  const perHead = members.length ? Math.round(total / members.length) : total
  const balances = members.map((member) => {
    const paid = rows.filter((r) => r.payer === member).reduce((sum, r) => sum + Number(r.amount || 0), 0)
    return { member, paid, balance: paid - perHead }
  })
  const debtors = balances.filter((b) => b.balance < 0).sort((a, b) => a.balance - b.balance)
  const creditors = balances.filter((b) => b.balance > 0).sort((a, b) => b.balance - a.balance)

  function addMember(event) {
    event.preventDefault()
    const name = newMember.trim()
    if (!name || members.includes(name)) return
    setMembers([...members, name])
    setNewMember('')
  }

  function addExtra(event) {
    event.preventDefault()
    const amount = Number(draft.amount)
    if (!draft.label.trim() || !Number.isFinite(amount) || amount <= 0) return
    setExtras([...extras, { id: crypto.randomUUID(), label: draft.label.trim(), amount, payer: draft.payer }])
    setDraft({ label: '', amount: '', payer: members[0] })
  }

  const settlements = []
  const debtorsCopy = debtors.map((d) => ({ ...d }))
  const creditorsCopy = creditors.map((c) => ({ ...c }))
  for (const debtor of debtorsCopy) {
    let owed = -debtor.balance
    for (const creditor of creditorsCopy) {
      if (owed <= 0) break
      const amount = Math.min(owed, creditor.balance)
      if (amount <= 0) continue
      settlements.push({ from: debtor.member, to: creditor.member, amount })
      owed -= amount
      creditor.balance -= amount
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-muted">
        Split the trip across the group and add shared extras such as a cab or a boat ride. Data stays in this
        browser under the plan id.
      </p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-lg bg-cream/70 px-3 py-2">
          <p className="text-[9px] uppercase tracking-wide text-muted">Trip</p>
          <p className="text-sm font-medium tabular">{inr(tripTotal)}</p>
        </div>
        <div className="rounded-lg bg-cream/70 px-3 py-2">
          <p className="text-[9px] uppercase tracking-wide text-muted">Extras</p>
          <p className="text-sm font-medium tabular">{inr(total - tripTotal)}</p>
        </div>
        <div className="rounded-lg bg-cream/70 px-3 py-2">
          <p className="text-[9px] uppercase tracking-wide text-muted">Total</p>
          <p className="text-sm font-medium tabular">{inr(total)}</p>
        </div>
        <div className="rounded-lg bg-cream/70 px-3 py-2">
          <p className="text-[9px] uppercase tracking-wide text-muted">Each</p>
          <p className="text-sm font-medium tabular">{inr(perHead)}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {members.map((member) => (
          <span key={member} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px]">
            {member}
            {members.length > 1 && (
              <button
                onClick={() => {
                  const nextMembers = members.filter((m) => m !== member)
                  setMembers(nextMembers)
                  setExtras(extras.map((e) => (e.payer === member ? { ...e, payer: nextMembers[0] } : e)))
                  if (draft.payer === member) setDraft({ ...draft, payer: nextMembers[0] })
                }}
                className="text-muted hover:text-clay"
                aria-label={`Remove ${member}`}
              >
                ×
              </button>
            )}
          </span>
        ))}
        <form onSubmit={addMember} className="inline-flex gap-1">
          <input
            value={newMember}
            onChange={(e) => setNewMember(e.target.value)}
            placeholder="Add person"
            className="w-24 rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] outline-none focus:border-clay"
          />
          <button className="rounded-full bg-ink px-2.5 py-1 text-[11px] text-cream">+</button>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-line">
        <table className="w-full text-left text-[11px]">
          <thead className="bg-cream/60 text-[9px] uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Item</th>
              <th className="px-3 py-2 font-medium">Paid by</th>
              <th className="px-3 py-2 text-right font-medium">Amount</th>
              <th className="px-2 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-line/60">
                <td className="px-3 py-2">{row.label}</td>
                <td className="px-3 py-2 text-muted">{row.payer}</td>
                <td className="px-3 py-2 text-right tabular">{inr(row.amount)}</td>
                <td className="px-2 py-2 text-right">
                  {!row.shared && (
                    <button
                      onClick={() => setExtras(extras.filter((e) => e.id !== row.id))}
                      className="text-muted hover:text-clay"
                      aria-label={`Remove ${row.label}`}
                    >
                      ×
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <form onSubmit={addExtra} className="flex flex-wrap items-end gap-2 border-t border-line bg-cream/40 px-3 py-2">
          <label className="min-w-28 flex-1">
            <span className="sr-only">Expense label</span>
            <input
              value={draft.label}
              onChange={(e) => setDraft({ ...draft, label: e.target.value })}
              placeholder="Extra expense"
              className="field !py-1.5 !text-[11px]"
            />
          </label>
          <label className="w-24">
            <span className="sr-only">Amount in rupees</span>
            <input
              type="number"
              min="1"
              value={draft.amount}
              onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
              placeholder="₹ amount"
              className="field !py-1.5 !text-[11px]"
            />
          </label>
          <label className="w-28">
            <span className="sr-only">Payer</span>
            <select
              value={draft.payer}
              onChange={(e) => setDraft({ ...draft, payer: e.target.value })}
              className="field !py-1.5 !text-[11px]"
            >
              {members.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <button className="rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-cream">Add</button>
        </form>
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Settle up</p>
        {settlements.length === 0 ? (
          <p className="mt-1 text-[11px] text-muted">Everyone is even.</p>
        ) : (
          <ul className="mt-1 space-y-1">
            {settlements.map((s, i) => (
              <li key={i} className="text-[11px]">
                <span className="font-medium">{s.from}</span> pays <span className="font-medium">{s.to}</span>{' '}
                <span className="tabular text-clay">{inr(Math.round(s.amount))}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
