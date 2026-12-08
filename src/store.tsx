import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createSeed } from './seed'
import type { CollectionKey, ItemOf, Settings, WeddingData } from './types'
import { now } from './utils'

/**
 * Persistência. Hoje fica no próprio aparelho (localStorage).
 * Para sincronizar entre os dois celulares depois, basta trocar este adaptador
 * por um que salve o mesmo objeto WeddingData no Supabase.
 */
export interface StorageAdapter {
  load(): WeddingData | null
  save(data: WeddingData): void
}

const KEY = 'casamento:v1'

export const localAdapter: StorageAdapter = {
  load() {
    try {
      const raw = localStorage.getItem(KEY)
      return raw ? migrate(JSON.parse(raw)) : null
    } catch {
      return null
    }
  },
  save(data) {
    localStorage.setItem(KEY, JSON.stringify(data))
  },
}

/** Garante que dados antigos/importados tenham todos os campos esperados. */
export function migrate(input: unknown): WeddingData {
  if (!input || typeof input !== 'object') throw new Error('Arquivo inválido')
  const raw = input as Partial<WeddingData>
  if (!raw.settings || !Array.isArray(raw.guests)) throw new Error('Este arquivo não parece ser um backup do app')
  const base = createSeed()
  const arr = <K extends CollectionKey>(k: K) => (Array.isArray(raw[k]) ? raw[k] : base[k]) as WeddingData[K]
  return {
    version: 1,
    updatedAt: raw.updatedAt ?? now(),
    settings: { ...base.settings, ...raw.settings },
    categories: arr('categories'),
    statuses: arr('statuses'),
    expenses: arr('expenses').map((e) => ({ ...e, quotes: e.quotes ?? [], paid: e.paid ?? 0, notes: e.notes ?? '' })),
    goals: arr('goals').map((g) => ({ ...g, link: g.link ?? '', limit: g.limit ?? false })),
    tasks: arr('tasks'),
    groups: arr('groups'),
    priorities: arr('priorities'),
    guests: arr('guests').map((g) => ({ ...g, count: g.count ?? 1, groupIds: g.groupIds ?? [] })),
    haves: arr('haves'),
  }
}

interface Store {
  data: WeddingData
  add<K extends CollectionKey>(key: K, item: ItemOf<K>): void
  addMany<K extends CollectionKey>(key: K, items: ItemOf<K>[]): void
  update<K extends CollectionKey>(key: K, id: string, patch: Partial<ItemOf<K>>): void
  remove<K extends CollectionKey>(key: K, id: string): void
  move<K extends CollectionKey>(key: K, id: string, dir: -1 | 1): void
  setSettings(patch: Partial<Settings>): void
  replaceAll(data: WeddingData): void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children, adapter = localAdapter }: { children: ReactNode; adapter?: StorageAdapter }) {
  const [data, setData] = useState<WeddingData>(() => adapter.load() ?? createSeed())

  useEffect(() => {
    adapter.save(data)
  }, [adapter, data])

  const mutate = useCallback((fn: (d: WeddingData) => WeddingData) => {
    setData((d) => ({ ...fn(d), updatedAt: now() }))
  }, [])

  const store = useMemo<Store>(
    () => ({
      data,
      add: (key, item) => mutate((d) => ({ ...d, [key]: [...d[key], stamp(item)] })),
      addMany: (key, items) => mutate((d) => ({ ...d, [key]: [...d[key], ...items.map(stamp)] })),
      update: (key, id, patch) =>
        mutate((d) => ({
          ...d,
          [key]: (d[key] as { id: string }[]).map((x) => (x.id === id ? stamp({ ...x, ...patch }) : x)),
        })),
      remove: (key, id) => mutate((d) => ({ ...d, [key]: (d[key] as { id: string }[]).filter((x) => x.id !== id) })),
      move: (key, id, dir) =>
        mutate((d) => {
          const list = [...(d[key] as { id: string }[])]
          const i = list.findIndex((x) => x.id === id)
          const j = i + dir
          if (i < 0 || j < 0 || j >= list.length) return d
          ;[list[i], list[j]] = [list[j], list[i]]
          return { ...d, [key]: list }
        }),
      setSettings: (patch) => mutate((d) => ({ ...d, settings: { ...d.settings, ...patch } })),
      replaceAll: (next) => setData(next),
    }),
    [data, mutate],
  )

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

function stamp<T>(item: T): T {
  return item && typeof item === 'object' && 'updatedAt' in item ? { ...item, updatedAt: now() } : item
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore fora do StoreProvider')
  return s
}
