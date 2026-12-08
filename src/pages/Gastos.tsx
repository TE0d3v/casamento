import { useState } from 'react'
import { useStore } from '../store'
import { budgetSummary, categoryTotals } from '../selectors'
import { Chip, Empty, Fab, Field, Modal, MoneyInput, Progress } from '../components/ui'
import type { Expense, Quote } from '../types'
import { money, now, uid } from '../utils'

export default function Gastos() {
  const { data } = useStore()
  const [editing, setEditing] = useState<Expense | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [open, setOpen] = useState<string | null>(null)
  const b = budgetSummary(data)
  const totals = categoryTotals(data)
  const statusOf = (id: string) => data.statuses.find((s) => s.id === id)

  const newExpense = (): Expense => ({
    id: uid(),
    title: '',
    categoryId: data.categories[0]?.id ?? '',
    statusId: data.statuses[0]?.id ?? '',
    value: 0,
    paid: 0,
    quotes: [],
    notes: '',
    updatedAt: now(),
  })

  const filtered = data.expenses.filter((e) => !statusFilter || e.statusId === statusFilter)

  return (
    <div className="page">
      <section className="card">
        <div className="card-title">
          <h3>Orçamento total</h3>
          <strong>{money(b.total)}</strong>
        </div>
        <Progress value={b.committed} max={b.total} danger={b.committed > b.total} />
        <div className="stats four">
          <div>
            <span className="muted">Previsto</span>
            <strong>{money(b.committed)}</strong>
          </div>
          <div>
            <span className="muted">Fechado</span>
            <strong>{money(b.closed)}</strong>
          </div>
          <div>
            <span className="muted">Pago</span>
            <strong>{money(b.paid)}</strong>
          </div>
          <div>
            <span className="muted">{b.remaining >= 0 ? 'Sobra' : 'Estourou'}</span>
            <strong className={b.remaining >= 0 ? 'ok' : 'bad'}>{money(Math.abs(b.remaining))}</strong>
          </div>
        </div>
      </section>

      <div className="chips-scroll">
        <Chip active={!statusFilter} onClick={() => setStatusFilter('')}>
          Todos
        </Chip>
        {data.statuses.map((s) => (
          <Chip key={s.id} color={s.color} active={statusFilter === s.id} onClick={() => setStatusFilter(statusFilter === s.id ? '' : s.id)}>
            {s.name}
          </Chip>
        ))}
      </div>

      {data.expenses.length === 0 && <Empty>Nenhum gasto ainda. Toque em “Novo gasto” para começar.</Empty>}

      {totals.map(({ category, value, paid }) => {
        const items = filtered.filter((e) => (category.id ? e.categoryId === category.id : !data.categories.some((c) => c.id === e.categoryId)))
        if (items.length === 0) return null
        const over = category.budget ? value > category.budget : false
        return (
          <section key={category.id || 'none'} className="group">
            <div className="group-head">
              <h3>{category.name}</h3>
              <span className={over ? 'bad' : 'muted'}>
                {money(value)}
                {category.budget ? ` de ${money(category.budget)}` : ''}
                {paid > 0 && ` · pago ${money(paid)}`}
              </span>
            </div>
            {category.budget ? <Progress value={value} max={category.budget} danger={over} /> : null}
            {items.map((e) => {
              const st = statusOf(e.statusId)
              const values = e.quotes.map((q) => q.value).filter((v) => v > 0)
              const isOpen = open === e.id
              return (
                <article key={e.id} className="item">
                  <button className="item-main" onClick={() => setOpen(isOpen ? null : e.id)}>
                    <div className="item-text">
                      <strong>{e.title || 'Sem nome'}</strong>
                      <div className="item-meta">
                        {st && <Chip color={st.color}>{st.name}</Chip>}
                        {e.quotes.length > 0 && (
                          <span className="muted">
                            {e.quotes.length} orçamento{e.quotes.length > 1 ? 's' : ''}
                            {values.length > 1 && ` · ${money(Math.min(...values))} a ${money(Math.max(...values))}`}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="item-value">
                      <strong>{e.value ? money(e.value) : '—'}</strong>
                      {e.paid > 0 && <span className="muted small">pago {money(e.paid)}</span>}
                    </div>
                  </button>
                  {isOpen && (
                    <div className="item-detail">
                      {e.quotes.length > 0 && (
                        <table className="quotes">
                          <tbody>
                            {e.quotes.map((q) => (
                              <tr key={q.id} className={q.id === e.chosenQuoteId ? 'chosen' : ''}>
                                <td>
                                  {q.id === e.chosenQuoteId && '★ '}
                                  {q.supplier || 'Sem nome'}
                                  {q.contact && <div className="muted small">{linkify(q.contact)}</div>}
                                  {q.notes && <div className="muted small">{q.notes}</div>}
                                </td>
                                <td className="num">{money(q.value)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                      {e.notes && <p className="notes">{e.notes}</p>}
                      <button className="btn" onClick={() => setEditing(e)}>
                        Editar
                      </button>
                    </div>
                  )}
                </article>
              )
            })}
          </section>
        )
      })}

      <Fab label="Novo gasto" onClick={() => setEditing(newExpense())} />
      {editing && <ExpenseForm initial={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

function linkify(contact: string) {
  const digits = contact.replace(/\D/g, '')
  if (digits.length >= 10 && digits.length <= 13 && !contact.includes('@')) {
    const phone = digits.length <= 11 ? `55${digits}` : digits
    return (
      <a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
        {contact}
      </a>
    )
  }
  if (contact.startsWith('@'))
    return (
      <a href={`https://instagram.com/${contact.slice(1)}`} target="_blank" rel="noreferrer">
        {contact}
      </a>
    )
  return contact
}

function ExpenseForm({ initial, onClose }: { initial: Expense; onClose: () => void }) {
  const { data, add, update, remove } = useStore()
  const exists = data.expenses.some((e) => e.id === initial.id)
  const [f, setF] = useState<Expense>(initial)
  const set = (patch: Partial<Expense>) => setF((x) => ({ ...x, ...patch }))
  const setQuote = (id: string, patch: Partial<Quote>) =>
    setF((x) => {
      const quotes = x.quotes.map((q) => (q.id === id ? { ...q, ...patch } : q))
      const chosen = quotes.find((q) => q.id === x.chosenQuoteId)
      return { ...x, quotes, value: chosen ? chosen.value : x.value }
    })

  const save = () => {
    if (!f.title.trim()) return alert('Dê um nome ao gasto (ex.: Fotógrafo, Banda, Vestido).')
    if (exists) update('expenses', f.id, f)
    else add('expenses', f)
    onClose()
  }

  return (
    <Modal
      title={exists ? 'Editar gasto' : 'Novo gasto'}
      onClose={onClose}
      footer={
        <>
          {exists && (
            <button
              className="btn danger-text"
              onClick={() => {
                if (confirm(`Apagar "${f.title}"?`)) {
                  remove('expenses', f.id)
                  onClose()
                }
              }}
            >
              Apagar
            </button>
          )}
          <span className="spacer" />
          <button className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn primary" onClick={save}>
            Salvar
          </button>
        </>
      }
    >
      <Field label="O que é">
        <input value={f.title} autoFocus={!exists} placeholder="Ex.: Fotógrafo, Banda, Vestido" onChange={(e) => set({ title: e.target.value })} />
      </Field>
      <div className="grid2">
        <Field label="Categoria">
          <select value={f.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
            {data.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <select value={f.statusId} onChange={(e) => set({ statusId: e.target.value })}>
            {data.statuses.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="grid2">
        <Field label="Valor previsto/fechado" hint={f.chosenQuoteId ? 'Vem do orçamento escolhido' : undefined}>
          <MoneyInput value={f.value} onChange={(value) => set({ value, chosenQuoteId: undefined })} />
        </Field>
        <Field label="Já pago">
          <MoneyInput value={f.paid} onChange={(paid) => set({ paid })} />
        </Field>
      </div>

      <div className="subhead">
        <h4>Orçamentos de fornecedores</h4>
        <button
          type="button"
          className="btn small"
          onClick={() => set({ quotes: [...f.quotes, { id: uid(), supplier: '', contact: '', value: 0, notes: '' }] })}
        >
          + Adicionar
        </button>
      </div>
      {f.quotes.length === 0 && <p className="muted small">Cadastre os contatos e valores que vocês levantaram e marque o escolhido.</p>}
      {f.quotes.map((q, i) => (
        <div key={q.id} className={`quote-edit${q.id === f.chosenQuoteId ? ' chosen' : ''}`}>
          <div className="grid2">
            <input value={q.supplier} placeholder={`Fornecedor ${i + 1}`} onChange={(e) => setQuote(q.id, { supplier: e.target.value })} />
            <MoneyInput value={q.value} onChange={(value) => setQuote(q.id, { value })} />
          </div>
          <input value={q.contact} placeholder="WhatsApp, @instagram ou e-mail" onChange={(e) => setQuote(q.id, { contact: e.target.value })} />
          <input value={q.notes} placeholder="Observações (o que inclui, horas, etc.)" onChange={(e) => setQuote(q.id, { notes: e.target.value })} />
          <div className="row-between">
            <label className="check">
              <input
                type="radio"
                name="chosen"
                checked={q.id === f.chosenQuoteId}
                onChange={() => set({ chosenQuoteId: q.id, value: q.value })}
              />
              Escolhido
            </label>
            <button
              type="button"
              className="btn small danger-text"
              onClick={() =>
                setF((x) => ({
                  ...x,
                  quotes: x.quotes.filter((y) => y.id !== q.id),
                  chosenQuoteId: x.chosenQuoteId === q.id ? undefined : x.chosenQuoteId,
                }))
              }
            >
              Remover
            </button>
          </div>
        </div>
      ))}

      <Field label="Anotações">
        <textarea rows={3} value={f.notes} onChange={(e) => set({ notes: e.target.value })} />
      </Field>
    </Modal>
  )
}
