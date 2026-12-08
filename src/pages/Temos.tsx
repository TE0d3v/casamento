import { useState } from 'react'
import { useStore } from '../store'
import { Empty, Fab, Field, Modal } from '../components/ui'
import type { HaveItem } from '../types'
import { now, uid } from '../utils'

export default function Temos() {
  const { data, update } = useStore()
  const [editing, setEditing] = useState<HaveItem | null>(null)
  const have = data.haves.filter((h) => h.have)
  const missing = data.haves.filter((h) => !h.have)

  const row = (h: HaveItem) => (
    <article key={h.id} className={`task${h.have ? ' have' : ''}`}>
      <input type="checkbox" checked={h.have} aria-label="Já temos" onChange={() => update('haves', h.id, { have: !h.have })} />
      <button className="task-main" onClick={() => setEditing(h)}>
        <span>{h.title}</span>
        {(h.detail || h.notes) && <span className="muted small">{[h.detail, h.notes].filter(Boolean).join(' · ')}</span>}
      </button>
    </article>
  )

  return (
    <div className="page">
      <p className="muted small">Marque o que já está garantido. Toque no item para anotar fornecedor, contato ou detalhes.</p>
      {data.haves.length === 0 && <Empty>Lista vazia. Adicione igreja, local, cerimonialista…</Empty>}
      {have.length > 0 && (
        <section className="group">
          <div className="group-head">
            <h3 className="ok">Já temos ({have.length})</h3>
          </div>
          {have.map(row)}
        </section>
      )}
      {missing.length > 0 && (
        <section className="group">
          <div className="group-head">
            <h3>Ainda falta ({missing.length})</h3>
          </div>
          {missing.map(row)}
        </section>
      )}
      <Fab label="Item" onClick={() => setEditing({ id: uid(), title: '', have: false, detail: '', notes: '', updatedAt: now() })} />
      {editing && <HaveForm initial={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

function HaveForm({ initial, onClose }: { initial: HaveItem; onClose: () => void }) {
  const { data, add, update, remove } = useStore()
  const exists = data.haves.some((h) => h.id === initial.id)
  const [f, setF] = useState(initial)
  const set = (patch: Partial<HaveItem>) => setF((x) => ({ ...x, ...patch }))
  const save = () => {
    if (!f.title.trim()) return alert('Dê um nome ao item.')
    if (exists) update('haves', f.id, f)
    else add('haves', f)
    onClose()
  }
  return (
    <Modal
      title={exists ? 'Editar item' : 'Novo item'}
      onClose={onClose}
      footer={
        <>
          {exists && (
            <button
              className="btn danger-text"
              onClick={() => {
                if (confirm(`Apagar "${f.title}"?`)) {
                  remove('haves', f.id)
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
      <Field label="Item">
        <input value={f.title} autoFocus={!exists} placeholder="Ex.: Igreja, Alianças, Cerimonialista" onChange={(e) => set({ title: e.target.value })} />
      </Field>
      <label className="check">
        <input type="checkbox" checked={f.have} onChange={(e) => set({ have: e.target.checked })} /> Já temos
      </label>
      <Field label="Quem / onde">
        <input value={f.detail} placeholder="Fornecedor, local, contato" onChange={(e) => set({ detail: e.target.value })} />
      </Field>
      <Field label="Anotações">
        <textarea rows={3} value={f.notes} onChange={(e) => set({ notes: e.target.value })} />
      </Field>
    </Modal>
  )
}
