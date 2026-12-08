import { useStore } from '../store'
import { budgetSummary, categoryTotals, goalCurrent, guestSummary } from '../selectors'
import { Progress } from '../components/ui'
import { daysUntil, fmtDate, fmtGoal, money, today } from '../utils'
import type { Tab } from '../App'

export default function Inicio({ go }: { go: (t: Tab) => void }) {
  const { data } = useStore()
  const { settings } = data
  const b = budgetSummary(data)
  const g = guestSummary(data)
  const days = daysUntil(settings.weddingDate)
  const pending = data.tasks.filter((t) => !t.done).sort((a, c) => (a.due || '9999').localeCompare(c.due || '9999'))
  const late = pending.filter((t) => t.due && t.due < today())
  const cats = categoryTotals(data).filter((c) => c.value > 0)
  const haves = data.haves.filter((h) => h.have).length

  return (
    <div className="page">
      <section className="hero">
        <p className="hero-names">{settings.coupleNames}</p>
        <p className="hero-count">
          {days > 0 ? (
            <>
              <strong>{days.toLocaleString('pt-BR')}</strong> dias
            </>
          ) : days === 0 ? (
            <strong>É hoje! 💍</strong>
          ) : (
            <strong>Casados! 💍</strong>
          )}
        </p>
        <p className="hero-sub">
          {fmtDate(settings.weddingDate)} · {settings.city}
        </p>
      </section>

      <section className="card clickable" onClick={() => go('gastos')}>
        <div className="card-title">
          <h3>Orçamento</h3>
          <span className="muted">{money(b.total)}</span>
        </div>
        <Progress value={b.committed} max={b.total} danger={b.committed > b.total} />
        <div className="stats">
          <div>
            <span className="muted">Previsto</span>
            <strong>{money(b.committed)}</strong>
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
        {cats.length > 0 && (
          <ul className="mini-list">
            {cats.map((c) => (
              <li key={c.category.id}>
                <span>{c.category.name}</span>
                <span>
                  {money(c.value)} <span className="muted">· {Math.round((c.value / (b.total || 1)) * 100)}%</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card clickable" onClick={() => go('convidados')}>
        <div className="card-title">
          <h3>Convidados</h3>
          <span className="muted">meta: até {g.goal}</span>
        </div>
        <Progress value={g.people} max={g.goal} danger={g.people > g.goal} />
        <div className="stats">
          <div>
            <span className="muted">Na lista</span>
            <strong>{g.people}</strong>
          </div>
          <div>
            <span className="muted">{g.people > g.goal ? 'Cortar' : 'Cabem'}</span>
            <strong className={g.people > g.goal ? 'bad' : 'ok'}>{Math.abs(g.goal - g.people)}</strong>
          </div>
          <div>
            <span className="muted">Confirmados</span>
            <strong>{g.confirmed}</strong>
          </div>
        </div>
        {g.byGroup.length > 0 && (
          <ul className="mini-list">
            {g.byGroup.map((r) => (
              <li key={r.group.id}>
                <span>{r.group.name}</span>
                <span>{r.people}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card clickable" onClick={() => go('tarefas')}>
        <div className="card-title">
          <h3>Próximas tarefas</h3>
          <span className="muted">
            {pending.length} pendente{pending.length === 1 ? '' : 's'}
            {late.length > 0 && <span className="bad"> · {late.length} atrasada{late.length === 1 ? '' : 's'}</span>}
          </span>
        </div>
        <ul className="mini-list">
          {pending.slice(0, 4).map((t) => (
            <li key={t.id}>
              <span className={t.due && t.due < today() ? 'bad' : ''}>{t.title}</span>
              <span className="muted">{fmtDate(t.due)}</span>
            </li>
          ))}
          {pending.length === 0 && <li className="muted">Nada pendente 🎉</li>}
        </ul>
      </section>

      {data.goals.length > 0 && (
        <section className="card clickable" onClick={() => go('tarefas')}>
          <div className="card-title">
            <h3>Metas</h3>
          </div>
          {data.goals.slice(0, 4).map((goal) => {
            const cur = goalCurrent(goal, data)
            const over = goal.limit && cur > goal.target
            return (
              <div key={goal.id} className="goal-mini">
                <div className="row-between">
                  <span>{goal.title}</span>
                  <span className={over ? 'bad' : 'muted'}>
                    {fmtGoal(cur, goal.unit)} / {fmtGoal(goal.target, goal.unit)}
                  </span>
                </div>
                <Progress value={cur} max={goal.target} danger={over} />
              </div>
            )
          })}
        </section>
      )}

      <section className="card clickable" onClick={() => go('temos')}>
        <div className="card-title">
          <h3>O que já temos</h3>
          <span className="muted">
            {haves} de {data.haves.length}
          </span>
        </div>
        <div className="chips-wrap">
          {data.haves.map((h) => (
            <span key={h.id} className={`have-pill${h.have ? ' yes' : ''}`}>
              {h.have ? '✓' : '○'} {h.title}
            </span>
          ))}
        </div>
      </section>
    </div>
  )
}

