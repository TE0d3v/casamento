import { useState } from 'react'
import { useStore } from '../store'
import { GOAL_LINKS, goalCurrent } from '../selectors'
import { Empty, Fab, Field, Modal, Progress, Segmented } from '../components/ui'
import type { Goal, Task } from '../types'
import { daysUntil, fmtDate, fmtGoal, now, today, uid } from '../utils'

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const monthLabel = (iso: string) => {
  if (!iso) return 'Sem prazo'
  const [y, m] = iso.split('-')
  const name = MONTHS[Number(m) - 1]
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} de ${y}`
}

export default function Tarefas() {
  const [tab, setTab] = useState<'tarefas' | 'metas'>('tarefas')
  return (
    <div className="page">
      <Segmented
        value={tab}
        options={[
          { value: 'tarefas', label: 'Tarefas' },
          { value: 'metas', label: 'Metas' },
        ]}
        onChange={setTab}
      />
      {tab === 'tarefas' ? <Tasks /> : <Goals />}
    </div>
  )
}

function Tasks() {
  const { data, add, update } = useStore()
  const [show, setShow] = useState<'pendentes' | 'feitas' | 'todas'>('pendentes')
  const [quick, setQuick] = useState('')
  const [editing, setEditing] = useState<Task | null>(null)
  const t0 = today()

  const newTask = (title = ''): Task => ({ id: uid(), title, done: false, due: '', categoryId: '', owner: 'Ambos', notes: '', updatedAt: now() })

  const list = data.tasks
    .filter((t) => (show === 'todas' ? true : show === 'feitas' ? t.done : !t.done))
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'))

  const groups: { label: string; items: Task[] }[] = []
  for (const t of list) {
    const label = !t.done && t.due && t.due < t0 ? 'Atrasadas' : monthLabel(t.due)
    const g = groups.find((x) => x.label === label)
    if (g) g.items.push(t)
    else groups.push({ label, items: [t] })
  }
  groups.sort((a, b) => (a.label === 'Atrasadas' ? -1 : b.label === 'Atrasadas' ? 1 : 0))

  const done = data.tasks.filter((t) => t.done).length

  return (
    <>
      <form
        className="quick-add"
        onSubmit={(e) => {
          e.preventDefault()
          if (quick.trim()) add('tasks', newTask(quick.trim()))
          setQuick('')
        }}
      >
        <input value={quick} placeholder="Nova tarefa rápida…" onChange={(e) => setQuick(e.target.value)} />
        <button className="btn primary" type="submit">
          Adicionar
        </button>
      </form>
      <div className="row-between">
        <Segmented
          value={show}
          options={[
            { value: 'pendentes', label: 'Pendentes' },
            { value: 'feitas', label: 'Feitas' },
            { value: 'todas', label: 'Todas' },
          ]}
          onChange={setShow}
        />
        <span className="muted small">
          {done}/{data.tasks.length} feitas
        </span>
      </div>
      {list.length === 0 && <Empty>{show === 'feitas' ? 'Nenhuma tarefa concluída ainda.' : 'Nada por aqui.'}</Empty>}
      {groups.map((g) => (
        <section key={g.label} className="group">
          <div className="group-head">
            <h3 className={g.label === 'Atrasadas' ? 'bad' : ''}>{g.label}</h3>
          </div>
          {g.items.map((t) => {
            const cat = data.categories.find((c) => c.id === t.categoryId)
            const d = t.due ? daysUntil(t.due) : null
            return (
              <article key={t.id} className={`task${t.done ? ' done' : ''}`}>
                <input type="checkbox" checked={t.done} aria-label="Concluída" onChange={() => update('tasks', t.id, { done: !t.done })} />
                <button className="task-main" onClick={() => setEditing(t)}>
                  <span>{t.title}</span>
                  <span className="muted small">
                    {[t.due && fmtDate(t.due), !t.done && d !== null && d >= 0 && d <= 30 ? `faltam ${d} dias` : '', t.owner !== 'Ambos' ? t.owner : '', cat?.name]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </button>
              </article>
            )
          })}
        </section>
      ))}
      <Fab label="Tarefa" onClick={() => setEditing(newTask())} />
      {editing && <TaskForm initial={editing} onClose={() => setEditing(null)} />}
    </>
  )
}

function TaskForm({ initial, onClose }: { initial: Task; onClose: () => void }) {
  const { data, add, update, remove } = useStore()
  const exists = data.tasks.some((t) => t.id === initial.id)
  const [f, setF] = useState(initial)
  const set = (patch: Partial<Task>) => setF((x) => ({ ...x, ...patch }))
  const owners = data.settings.coupleNames.split(/\s*&\s*|\s+e\s+/).filter(Boolean)

  const save = () => {
    if (!f.title.trim()) return alert('Escreva a tarefa.')
    if (exists) update('tasks', f.id, f)
    else add('tasks', f)
    onClose()
  }
  return (
    <Modal
      title={exists ? 'Editar tarefa' : 'Nova tarefa'}
      onClose={onClose}
      footer={
        <>
          {exists && (
            <button
              className="btn danger-text"
              onClick={() => {
                if (confirm('Apagar esta tarefa?')) {
                  remove('tasks', f.id)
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
      <Field label="Tarefa">
        <input value={f.title} autoFocus={!exists} onChange={(e) => set({ title: e.target.value })} />
      </Field>
      <div className="grid2">
        <Field label="Prazo">
          <input type="date" value={f.due} onChange={(e) => set({ due: e.target.value })} />
        </Field>
        <Field label="Quem cuida">
          <select value={f.owner} onChange={(e) => set({ owner: e.target.value })}>
            {[...owners, 'Ambos'].map((o) => (
              <option key={o}>{o}</option>
            ))}
            {![...owners, 'Ambos'].includes(f.owner) && <option>{f.owner}</option>}
          </select>
        </Field>
      </div>
      <Field label="Categoria (opcional)">
        <select value={f.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
          <option value="">—</option>
          {data.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <label className="check">
        <input type="checkbox" checked={f.done} onChange={(e) => set({ done: e.target.checked })} /> Concluída
      </label>
      <Field label="Anotações">
        <textarea rows={3} value={f.notes} onChange={(e) => set({ notes: e.target.value })} />
      </Field>
    </Modal>
  )
}

function Goals() {
  const { data } = useStore()
  const [editing, setEditing] = useState<Goal | null>(null)
  const newGoal = (): Goal => ({ id: uid(), title: '', target: 0, current: 0, link: '', limit: false, unit: '', deadline: '', notes: '', updatedAt: now() })

  return (
    <>
      {data.goals.length === 0 && <Empty>Nenhuma meta ainda.</Empty>}
      {data.goals.map((g) => {
        const cur = goalCurrent(g, data)
        const over = g.limit && cur > g.target
        const reached = !g.limit && cur >= g.target && g.target > 0
        return (
          <article key={g.id} className="card clickable" onClick={() => setEditing(g)}>
            <div className="card-title">
              <h3>
                {reached && '✓ '}
                {g.title}
              </h3>
            </div>
            <Progress value={cur} max={g.target} danger={over} />
            <div className="row-between small">
              <span className={over ? 'bad' : reached ? 'ok' : ''}>
                {fmtGoal(cur, g.unit)} {g.limit ? 'de no máximo' : 'de'} {fmtGoal(g.target, g.unit)}
              </span>
              <span className="muted">{g.deadline && `até ${fmtDate(g.deadline)}`}</span>
            </div>
            {g.link && <span className="muted small">Atualiza sozinho: {GOAL_LINKS.find((l) => l.value === g.link)?.label.toLowerCase()}</span>}
          </article>
        )
      })}
      <Fab label="Meta" onClick={() => setEditing(newGoal())} />
      {editing && <GoalForm initial={editing} onClose={() => setEditing(null)} />}
    </>
  )
}

function GoalForm({ initial, onClose }: { initial: Goal; onClose: () => void }) {
  const { data, add, update, remove } = useStore()
  const exists = data.goals.some((g) => g.id === initial.id)
  const [f, setF] = useState(initial)
  const set = (patch: Partial<Goal>) => setF((x) => ({ ...x, ...patch }))
  const save = () => {
    if (!f.title.trim()) return alert('Dê um nome à meta.')
    if (exists) update('goals', f.id, f)
    else add('goals', f)
    onClose()
  }
  return (
    <Modal
      title={exists ? 'Editar meta' : 'Nova meta'}
      onClose={onClose}
      footer={
        <>
          {exists && (
            <button
              className="btn danger-text"
              onClick={() => {
                if (confirm('Apagar esta meta?')) {
                  remove('goals', f.id)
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
      <Field label="Meta">
        <input value={f.title} autoFocus={!exists} placeholder="Ex.: Guardar R$ 10 mil até dezembro" onChange={(e) => set({ title: e.target.value })} />
      </Field>
      <Field label="O valor atual vem de">
        <select value={f.link} onChange={(e) => set({ link: e.target.value as Goal['link'], unit: e.target.value === 'committed' || e.target.value === 'paid' ? 'R$' : f.unit })}>
          {GOAL_LINKS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid2">
        <Field label="Alvo">
          <input type="number" inputMode="decimal" value={f.target || ''} onChange={(e) => set({ target: Number(e.target.value) || 0 })} />
        </Field>
        {f.link === '' ? (
          <Field label="Atual">
            <input type="number" inputMode="decimal" value={f.current || ''} onChange={(e) => set({ current: Number(e.target.value) || 0 })} />
          </Field>
        ) : (
          <Field label="Atual">
            <input disabled value={fmtGoal(goalCurrent(f, data), f.unit)} />
          </Field>
        )}
      </div>
      <div className="grid2">
        <Field label="Unidade" hint="R$, pessoas, %…">
          <input value={f.unit} onChange={(e) => set({ unit: e.target.value })} />
        </Field>
        <Field label="Prazo">
          <input type="date" value={f.deadline} onChange={(e) => set({ deadline: e.target.value })} />
        </Field>
      </div>
      <label className="check">
        <input type="checkbox" checked={f.limit} onChange={(e) => set({ limit: e.target.checked })} /> É um limite (não passar do alvo)
      </label>
      <Field label="Anotações">
        <textarea rows={2} value={f.notes} onChange={(e) => set({ notes: e.target.value })} />
      </Field>
    </Modal>
  )
}
