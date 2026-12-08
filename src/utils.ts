export const uid = () =>
  (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36))

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
export const money = (n: number) => brl.format(Number.isFinite(n) ? n : 0)

export const now = () => new Date().toISOString()

/** Data local de hoje em AAAA-MM-DD. */
export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const fmtDate = (iso: string) => {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

export const daysUntil = (iso: string) => {
  if (!iso) return 0
  const [y, m, d] = iso.split('-').map(Number)
  const target = new Date(y, m - 1, d)
  const t = new Date()
  const start = new Date(t.getFullYear(), t.getMonth(), t.getDate())
  return Math.round((target.getTime() - start.getTime()) / 86400000)
}

export const sum = (xs: number[]) => xs.reduce((a, b) => a + (Number(b) || 0), 0)

export const pct = (part: number, total: number) => (total > 0 ? Math.min(100, Math.max(0, (part / total) * 100)) : 0)

export const normalize = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export const COLORS = ['#9d4a5c', '#c9785d', '#d4a24c', '#6c9a6b', '#4f8a9e', '#6b6fb0', '#9a6bb0', '#8a8580']

export function fmtGoal(n: number, unit: string) {
  if (unit === 'R$') return money(n)
  return `${n.toLocaleString('pt-BR')}${unit ? ' ' + unit : ''}`
}
