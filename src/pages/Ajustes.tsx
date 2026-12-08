import { useRef, useState, type ReactNode } from 'react'
import { migrate, useStore } from '../store'
import { createSeed } from '../seed'
import { ColorPicker, Field, MoneyInput, Segmented } from '../components/ui'
import { COLORS, money, sum, today, uid } from '../utils'

export default function Ajustes() {
  const store = useStore()
  const { data, setSettings, update, add, remove, move } = store
  const s = data.settings
  const fileRef = useRef<HTMLInputElement>(null)
  const catBudgets = sum(data.categories.map((c) => c.budget ?? 0))

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `casamento-backup-${today()}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importJson = async (file: File) => {
    try {
      const next = migrate(JSON.parse(await file.text()))
      if (confirm(`Substituir os dados deste aparelho pelo backup (${next.guests.length} convidados, ${next.expenses.length} gastos, ${next.tasks.length} tarefas)?`)) {
        store.replaceAll(next)
        alert('Backup importado!')
      }
    } catch (e) {
      alert(`Não consegui ler o arquivo: ${(e as Error).message}`)
    }
  }

  const inUse = (n: number, what: string) => {
    if (n > 0) {
      alert(`Não dá para apagar: ${n} ${what} usa${n > 1 ? 'm' : ''} esse item. Troque antes de apagar.`)
      return true
    }
    return false
  }

  return (
    <div className="page">
      <section className="card">
        <h3>Casamento</h3>
        <Field label="Nome do casal">
          <input value={s.coupleNames} onChange={(e) => setSettings({ coupleNames: e.target.value })} />
        </Field>
        <div className="grid2">
          <Field label="Data">
            <input type="date" value={s.weddingDate} onChange={(e) => setSettings({ weddingDate: e.target.value })} />
          </Field>
          <Field label="Cidade">
            <input value={s.city} onChange={(e) => setSettings({ city: e.target.value })} />
          </Field>
        </div>
        <div className="grid2">
          <Field label="Orçamento total">
            <MoneyInput value={s.budgetTotal} onChange={(budgetTotal) => setSettings({ budgetTotal })} />
          </Field>
          <Field label="Meta de convidados">
            <input type="number" inputMode="numeric" value={s.guestGoal || ''} onChange={(e) => setSettings({ guestGoal: Number(e.target.value) || 0 })} />
          </Field>
        </div>
      </section>

      <section className="card">
        <h3>Aparência</h3>
        <Segmented
          value={s.theme}
          options={[
            { value: 'auto', label: 'Automático' },
            { value: 'light', label: '☀︎ Claro' },
            { value: 'dark', label: '☾ Escuro' },
          ]}
          onChange={(theme) => setSettings({ theme })}
        />
        <p className="muted small">Automático segue o modo claro/escuro do celular.</p>
      </section>

      <Section title="Categorias de gasto" hint={catBudgets > 0 ? `Tetos somam ${money(catBudgets)} de ${money(s.budgetTotal)}` : 'Defina um teto por categoria se quiser acompanhar.'}>
        {data.categories.map((c, i) => (
          <Row key={c.id} onUp={i > 0 ? () => move('categories', c.id, -1) : undefined} onDown={i < data.categories.length - 1 ? () => move('categories', c.id, 1) : undefined}
            onDelete={() => {
              const n = data.expenses.filter((e) => e.categoryId === c.id).length
              if (confirm(n ? `${n} gasto(s) vão ficar "Sem categoria". Apagar "${c.name}"?` : `Apagar "${c.name}"?`)) remove('categories', c.id)
            }}>
            <input value={c.name} onChange={(e) => update('categories', c.id, { name: e.target.value })} />
            <MoneyInput value={c.budget ?? 0} placeholder="teto" onChange={(budget) => update('categories', c.id, { budget })} />
          </Row>
        ))}
        <AddButton onClick={() => add('categories', { id: uid(), name: 'Nova categoria' })} />
      </Section>

      <Section title="Status dos gastos" hint='"Conta como fechado" entra no total "Fechado" do resumo.'>
        {data.statuses.map((st, i) => (
          <Row key={st.id} onUp={i > 0 ? () => move('statuses', st.id, -1) : undefined} onDown={i < data.statuses.length - 1 ? () => move('statuses', st.id, 1) : undefined}
            onDelete={() => !inUse(data.expenses.filter((e) => e.statusId === st.id).length, 'gasto(s)') && remove('statuses', st.id)}>
            <input value={st.name} onChange={(e) => update('statuses', st.id, { name: e.target.value })} />
            <label className="check small">
              <input type="checkbox" checked={st.closed} onChange={(e) => update('statuses', st.id, { closed: e.target.checked })} /> Conta como fechado
            </label>
            <ColorPicker value={st.color} onChange={(color) => update('statuses', st.id, { color })} />
          </Row>
        ))}
        <AddButton onClick={() => add('statuses', { id: uid(), name: 'Novo status', color: COLORS[data.statuses.length % COLORS.length], closed: false })} />
      </Section>

      <Section title="Grupos de convidados" hint="Ex.: Cerimônia, Festa, Pré-wedding, Padrinhos.">
        {data.groups.map((g, i) => (
          <Row key={g.id} onUp={i > 0 ? () => move('groups', g.id, -1) : undefined} onDown={i < data.groups.length - 1 ? () => move('groups', g.id, 1) : undefined}
            onDelete={() => {
              if (!confirm(`Apagar o grupo "${g.name}"? Os convidados continuam na lista.`)) return
              data.guests.filter((x) => x.groupIds.includes(g.id)).forEach((x) => update('guests', x.id, { groupIds: x.groupIds.filter((y) => y !== g.id) }))
              remove('groups', g.id)
            }}>
            <input value={g.name} onChange={(e) => update('groups', g.id, { name: e.target.value })} />
            <ColorPicker value={g.color} onChange={(color) => update('groups', g.id, { color })} />
          </Row>
        ))}
        <AddButton onClick={() => add('groups', { id: uid(), name: 'Novo grupo', color: COLORS[(data.groups.length + 3) % COLORS.length] })} />
      </Section>

      <Section title="Prioridades de convidados" hint="Da mais importante para a menos importante. A simulação de cortes usa essa ordem.">
        {data.priorities.map((p, i) => (
          <Row key={p.id} onUp={i > 0 ? () => move('priorities', p.id, -1) : undefined} onDown={i < data.priorities.length - 1 ? () => move('priorities', p.id, 1) : undefined}
            onDelete={() => !inUse(data.guests.filter((g) => g.priorityId === p.id).length, 'convidado(s)') && remove('priorities', p.id)}>
            <input value={p.name} onChange={(e) => update('priorities', p.id, { name: e.target.value })} />
            <ColorPicker value={p.color} onChange={(color) => update('priorities', p.id, { color })} />
          </Row>
        ))}
        <AddButton onClick={() => add('priorities', { id: uid(), name: 'Nova prioridade', color: COLORS[(data.priorities.length + 5) % COLORS.length] })} />
      </Section>

      <section className="card">
        <h3>Backup</h3>
        <p className="muted small">
          Os dados ficam salvos só neste aparelho. Exporte um backup de vez em quando e use “Importar” para passar tudo para o outro celular.
        </p>
        <div className="btn-row">
          <button className="btn primary" onClick={exportJson}>
            Exportar backup
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            Importar backup
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
        </div>
        <button
          className="btn danger-text"
          onClick={() => confirm('Apagar TUDO deste aparelho e começar do zero? Exporte um backup antes.') && store.replaceAll(createSeed())}
        >
          Recomeçar do zero
        </button>
        <p className="muted small">Última alteração: {new Date(data.updatedAt).toLocaleString('pt-BR')}</p>
      </section>
    </div>
  )
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="card">
      <button className="section-toggle" onClick={() => setOpen(!open)}>
        <h3>{title}</h3>
        <span>{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <>
          {hint && <p className="muted small">{hint}</p>}
          <div className="edit-list">{children}</div>
        </>
      )}
    </section>
  )
}

function Row({ children, onUp, onDown, onDelete }: { children: ReactNode; onUp?: () => void; onDown?: () => void; onDelete: () => void }) {
  return (
    <div className="edit-row">
      <div className="edit-fields">{children}</div>
      <div className="edit-actions">
        <button className="icon-btn" disabled={!onUp} onClick={onUp} aria-label="Subir">↑</button>
        <button className="icon-btn" disabled={!onDown} onClick={onDown} aria-label="Descer">↓</button>
        <button className="icon-btn danger-text" onClick={onDelete} aria-label="Apagar">🗑</button>
      </div>
    </div>
  )
}

function AddButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="btn small" onClick={onClick}>
      + Adicionar
    </button>
  )
}
