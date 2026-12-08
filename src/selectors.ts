import type { Goal, WeddingData } from './types'
import { sum } from './utils'

export function budgetSummary(d: WeddingData) {
  const closedIds = new Set(d.statuses.filter((s) => s.closed).map((s) => s.id))
  const committed = sum(d.expenses.map((e) => e.value))
  const closed = sum(d.expenses.filter((e) => closedIds.has(e.statusId)).map((e) => e.value))
  const paid = sum(d.expenses.map((e) => e.paid))
  const total = d.settings.budgetTotal
  return {
    total,
    committed,
    closed,
    open: committed - closed,
    paid,
    toPay: committed - paid,
    remaining: total - committed,
  }
}

export function categoryTotals(d: WeddingData) {
  const rows = d.categories.map((c) => {
    const items = d.expenses.filter((e) => e.categoryId === c.id)
    return { category: c, count: items.length, value: sum(items.map((e) => e.value)), paid: sum(items.map((e) => e.paid)) }
  })
  const known = new Set(d.categories.map((c) => c.id))
  const orphan = d.expenses.filter((e) => !known.has(e.categoryId))
  if (orphan.length)
    rows.push({
      category: { id: '', name: 'Sem categoria' },
      count: orphan.length,
      value: sum(orphan.map((e) => e.value)),
      paid: sum(orphan.map((e) => e.paid)),
    })
  return rows
}

export function guestSummary(d: WeddingData) {
  const people = sum(d.guests.map((g) => g.count))
  const byGroup = d.groups.map((gr) => ({
    group: gr,
    people: sum(d.guests.filter((g) => g.groupIds.includes(gr.id)).map((g) => g.count)),
  }))
  const byPriority = d.priorities.map((p) => ({
    priority: p,
    people: sum(d.guests.filter((g) => g.priorityId === p.id).map((g) => g.count)),
  }))
  const confirmed = sum(d.guests.filter((g) => g.rsvp === 'confirmado').map((g) => g.count))
  const declined = sum(d.guests.filter((g) => g.rsvp === 'recusou').map((g) => g.count))
  return { people, rows: d.guests.length, byGroup, byPriority, confirmed, declined, goal: d.settings.guestGoal }
}

export function goalCurrent(goal: Goal, d: WeddingData) {
  switch (goal.link) {
    case 'guests':
      return guestSummary(d).people
    case 'committed':
      return budgetSummary(d).committed
    case 'paid':
      return budgetSummary(d).paid
    case 'tasksDone':
      return d.tasks.filter((t) => t.done).length
    default:
      return goal.current
  }
}

export const GOAL_LINKS: { value: Goal['link']; label: string }[] = [
  { value: '', label: 'Digitar à mão' },
  { value: 'guests', label: 'Pessoas na lista de convidados' },
  { value: 'committed', label: 'Total previsto em gastos' },
  { value: 'paid', label: 'Total já pago' },
  { value: 'tasksDone', label: 'Tarefas concluídas' },
]
