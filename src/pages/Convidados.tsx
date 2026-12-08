import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { guestSummary } from '../selectors'
import { Chip, Empty, Fab, Field, Modal, Progress, Segmented } from '../components/ui'
import type { Guest, Rsvp } from '../types'
import { normalize, now, uid } from '../utils'

const RSVP: { value: Rsvp; label: string }[] = [
  { value: 'pendente', label: 'Pendente' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'recusou', label: 'Não vai' },
]
const SIDES = ['Noivo', 'Noiva', 'Ambos']

export default function Convidados() {
  const { data, update } = useStore()
  const [editing, setEditing] = useState<Guest | null>(null)
  const [bulk, setBulk] = useState(false)
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('')
  const [prio, setPrio] = useState('')
  const [rsvp, setRsvp] = useState<'' | Rsvp>('')
  const s = guestSummary(data)
  const over = s.people - s.goal

  const filtered = useMemo(() => {
    const nq = normalize(q.trim())
    const order = new Map(data.priorities.map((p, i) => [p.id, i]))
    return data.guests
      .filter((g) => (!nq || normalize(g.name).includes(nq) || normalize(g.notes).includes(nq)))
      .filter((g) => !group || (group === '__none' ? g.groupIds.length === 0 : g.groupIds.includes(group)))
      .filter((g) => !prio || g.priorityId === prio)
      .filter((g) => !rsvp || g.rsvp === rsvp)
      .sort((a, b) => (order.get(a.priorityId) ?? 99) - (order.get(b.priorityId) ?? 99) || a.name.localeCompare(b.name, 'pt-BR'))
  }, [data.guests, data.priorities, q, group, prio, rsvp])
  const filteredPeople = filtered.reduce((n, g) => n + g.count, 0)

  // Simulação de corte: quantas pessoas ficam se cortar das prioridades mais baixas para as mais altas
  const cuts = [...s.byPriority].reverse().map((r, i, arr) => ({
    ...r,
    after: s.people - arr.slice(0, i + 1).reduce((n, x) => n + x.people, 0),
  }))

  const newGuest = (): Guest => ({
    id: uid(),
    name: '',
    count: 1,
    side: 'Ambos',
    priorityId: data.priorities[0]?.id ?? '',
    groupIds: data.groups.map((g) => g.id),
    rsvp: 'pendente',
    phone: '',
    notes: '',
    updatedAt: now(),
  })

  const toggleGroup = (g: Guest, gid: string) =>
    update('guests', g.id, { groupIds: g.groupIds.includes(gid) ? g.groupIds.filter((x) => x !== gid) : [...g.groupIds, gid] })

  return (
    <div className="page">
      <section className="card">
        <div className="card-title">
          <h3>{s.people} pessoas na lista</h3>
          <span className="muted">meta: até {s.goal}</span>
        </div>
        <Progress value={s.people} max={s.goal} danger={over > 0} />
        <p className={over > 0 ? 'bad small' : 'ok small'}>
          {over > 0 ? `Passou ${over} da meta.` : `Ainda cabem ${-over}.`} {s.confirmed > 0 && `${s.confirmed} confirmados.`}
        </p>
        <div className="mini-grid">
          {s.byGroup.map((r) => (
            <div key={r.group.id}>
              <span className="dot" style={{ background: r.group.color }} /> {r.group.name}
              <strong>{r.people}</strong>
            </div>
          ))}
        </div>
        {s.people > 0 && data.priorities.length > 1 && (
          <details className="cut-sim">
            <summary>Simular cortes por prioridade</summary>
            <ul className="mini-list">
              {s.byPriority.map((r) => (
                <li key={r.priority.id}>
                  <span>
                    <span className="dot" style={{ background: r.priority.color }} /> {r.priority.name}
                  </span>
                  <span>{r.people} {r.people === 1 ? 'pessoa' : 'pessoas'}</span>
                </li>
              ))}
            </ul>
            {cuts.slice(0, -1).map((c) => (
              <p key={c.priority.id} className="small">
                Sem “{c.priority.name}”{cuts.indexOf(c) > 0 ? ' e abaixo' : ''}: <strong className={c.after > s.goal ? 'bad' : 'ok'}>{c.after} {c.after === 1 ? 'pessoa' : 'pessoas'}</strong>
              </p>
            ))}
          </details>
        )}
      </section>

      <input className="search" type="search" placeholder="Buscar convidado…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips-scroll">
        <Chip active={!group} onClick={() => setGroup('')}>
          Todos os grupos
        </Chip>
        {data.groups.map((g) => (
          <Chip key={g.id} color={g.color} active={group === g.id} onClick={() => setGroup(group === g.id ? '' : g.id)}>
            {g.name}
          </Chip>
        ))}
        <Chip active={group === '__none'} onClick={() => setGroup(group === '__none' ? '' : '__none')}>
          Sem grupo
        </Chip>
      </div>
      <div className="chips-scroll">
        {data.priorities.map((p) => (
          <Chip key={p.id} color={p.color} active={prio === p.id} onClick={() => setPrio(prio === p.id ? '' : p.id)}>
            {p.name}
          </Chip>
        ))}
        {RSVP.map((r) => (
          <Chip key={r.value} active={rsvp === r.value} onClick={() => setRsvp(rsvp === r.value ? '' : r.value)}>
            {r.label}
          </Chip>
        ))}
      </div>

      {(q || group || prio || rsvp) && (
        <p className="muted small">
          Mostrando {filtered.length} {filtered.length === 1 ? 'linha' : 'linhas'} · {filteredPeople} pessoas
        </p>
      )}

      {data.guests.length === 0 && (
        <Empty>
          Nenhum convidado ainda. Use “Colar vários” para colar uma lista de nomes, um por linha.
        </Empty>
      )}

      <div className="list">
        {filtered.map((g) => {
          const p = data.priorities.find((x) => x.id === g.priorityId)
          return (
            <article key={g.id} className={`guest${g.rsvp === 'recusou' ? ' declined' : ''}`}>
              <button className="guest-main" onClick={() => setEditing(g)}>
                <span className="dot" style={{ background: p?.color ?? '#ccc' }} title={p?.name} />
                <span className="guest-name">
                  {g.name}
                  {g.count > 1 && <span className="badge">{g.count}</span>}
                  <span className="muted small">
                    {' '}
                    {g.side !== 'Ambos' ? g.side : ''}
                    {g.rsvp === 'confirmado' ? ' · ✓ confirmado' : g.rsvp === 'recusou' ? ' · não vai' : ''}
                  </span>
                </span>
              </button>
              <div className="guest-groups">
                {data.groups.map((gr) => (
                  <button
                    key={gr.id}
                    className={`gtoggle${g.groupIds.includes(gr.id) ? ' on' : ''}`}
                    style={{ ['--chip' as string]: gr.color }}
                    title={gr.name}
                    onClick={() => toggleGroup(g, gr.id)}
                  >
                    {shortName(gr.name)}
                  </button>
                ))}
              </div>
            </article>
          )
        })}
      </div>

      <div className="fab-row">
        <button className="btn" onClick={() => setBulk(true)}>
          Colar vários
        </button>
        <Fab label="Convidado" onClick={() => setEditing(newGuest())} />
      </div>
      {editing && <GuestForm initial={editing} onClose={() => setEditing(null)} />}
      {bulk && <BulkAdd onClose={() => setBulk(false)} template={newGuest} />}
    </div>
  )
}

/** "Vai para a cerimônia" -> "Cerimônia" */
function shortName(name: string) {
  const m = name.match(/(?:vai\s+(?:para|pra)\s+(?:a|o)?\s*)(.+)/i)
  const n = m ? m[1] : name
  return n.charAt(0).toUpperCase() + n.slice(1)
}

function GuestForm({ initial, onClose }: { initial: Guest; onClose: () => void }) {
  const { data, add, update, remove } = useStore()
  const exists = data.guests.some((g) => g.id === initial.id)
  const [f, setF] = useState(initial)
  const set = (patch: Partial<Guest>) => setF((x) => ({ ...x, ...patch }))

  const save = () => {
    if (!f.name.trim()) return alert('Coloque o nome do convidado.')
    if (exists) update('guests', f.id, f)
    else add('guests', { ...f, name: f.name.trim() })
    onClose()
  }

  return (
    <Modal
      title={exists ? 'Editar convidado' : 'Novo convidado'}
      onClose={onClose}
      footer={
        <>
          {exists && (
            <button
              className="btn danger-text"
              onClick={() => {
                if (confirm(`Tirar "${f.name}" da lista?`)) {
                  remove('guests', f.id)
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
      <Field label="Nome">
        <input value={f.name} autoFocus={!exists} placeholder="Ex.: Tia Lúcia e Tio Carlos" onChange={(e) => set({ name: e.target.value })} />
      </Field>
      <div className="grid2">
        <Field label="Quantas pessoas" hint="Casal = 2, família = 4…">
          <input type="number" min={1} inputMode="numeric" value={f.count} onChange={(e) => set({ count: Math.max(1, Number(e.target.value) || 1) })} />
        </Field>
        <Field label="Lado">
          <select value={f.side} onChange={(e) => set({ side: e.target.value })}>
            {SIDES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Prioridade">
        <div className="chips-wrap">
          {data.priorities.map((p) => (
            <Chip key={p.id} color={p.color} active={f.priorityId === p.id} onClick={() => set({ priorityId: p.id })}>
              {p.name}
            </Chip>
          ))}
        </div>
      </Field>
      <Field label="Grupos">
        <div className="chips-wrap">
          {data.groups.map((g) => (
            <Chip
              key={g.id}
              color={g.color}
              active={f.groupIds.includes(g.id)}
              onClick={() => set({ groupIds: f.groupIds.includes(g.id) ? f.groupIds.filter((x) => x !== g.id) : [...f.groupIds, g.id] })}
            >
              {f.groupIds.includes(g.id) ? '✓ ' : ''}
              {g.name}
            </Chip>
          ))}
        </div>
      </Field>
      <Field label="Presença">
        <Segmented value={f.rsvp} options={RSVP} onChange={(rsvp) => set({ rsvp })} />
      </Field>
      <Field label="Telefone">
        <input type="tel" value={f.phone} onChange={(e) => set({ phone: e.target.value })} />
      </Field>
      <Field label="Anotações">
        <textarea rows={2} value={f.notes} onChange={(e) => set({ notes: e.target.value })} />
      </Field>
    </Modal>
  )
}

function BulkAdd({ onClose, template }: { onClose: () => void; template: () => Guest }) {
  const { data, addMany } = useStore()
  const base = template()
  const [text, setText] = useState('')
  const [f, setF] = useState({ priorityId: base.priorityId, groupIds: base.groupIds, side: base.side })
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

  const save = () => {
    addMany(
      'guests',
      lines.map((line) => {
        // "Fulano e Ciclana; 2" ou "Família Silva - 4" define a quantidade de pessoas
        const m = line.match(/^(.*?)[\s]*[;,\-–]\s*(\d{1,2})$/)
        return { ...template(), ...f, name: (m ? m[1] : line).trim(), count: m ? Number(m[2]) : 1 }
      }),
    )
    onClose()
  }

  return (
    <Modal
      title="Colar vários convidados"
      onClose={onClose}
      footer={
        <>
          <span className="spacer" />
          <button className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn primary" disabled={!lines.length} onClick={save}>
            Adicionar {lines.length || ''}
          </button>
        </>
      }
    >
      <Field label="Um convidado por linha" hint='Para mais de uma pessoa, termine com a quantidade: "Família Silva - 4"'>
        <textarea rows={8} value={text} autoFocus placeholder={'Tia Lúcia\nJoão e Maria - 2\nFamília Souza - 4'} onChange={(e) => setText(e.target.value)} />
      </Field>
      <Field label="Prioridade de todos">
        <div className="chips-wrap">
          {data.priorities.map((p) => (
            <Chip key={p.id} color={p.color} active={f.priorityId === p.id} onClick={() => setF({ ...f, priorityId: p.id })}>
              {p.name}
            </Chip>
          ))}
        </div>
      </Field>
      <Field label="Grupos de todos">
        <div className="chips-wrap">
          {data.groups.map((g) => (
            <Chip
              key={g.id}
              color={g.color}
              active={f.groupIds.includes(g.id)}
              onClick={() => setF({ ...f, groupIds: f.groupIds.includes(g.id) ? f.groupIds.filter((x) => x !== g.id) : [...f.groupIds, g.id] })}
            >
              {f.groupIds.includes(g.id) ? '✓ ' : ''}
              {g.name}
            </Chip>
          ))}
        </div>
      </Field>
      <Field label="Lado">
        <Segmented value={f.side} options={SIDES.map((s) => ({ value: s, label: s }))} onChange={(side) => setF({ ...f, side })} />
      </Field>
    </Modal>
  )
}
