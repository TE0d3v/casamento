export type ID = string

export interface Settings {
  coupleNames: string
  weddingDate: string // AAAA-MM-DD
  city: string
  budgetTotal: number
  guestGoal: number
  theme: Theme
}

export type Theme = 'auto' | 'light' | 'dark'

/** Categoria de gasto (Local, Fotografia, Música...). `budget` é o teto opcional da categoria. */
export interface Category {
  id: ID
  name: string
  budget?: number
}

/** Status de gasto/fornecedor (A pesquisar, A confirmar, Fechado, Completo...). */
export interface Status {
  id: ID
  name: string
  color: string
  /** Se marcado, o gasto conta como fechado no resumo. */
  closed: boolean
}

export interface Quote {
  id: ID
  supplier: string
  contact: string
  value: number
  notes: string
}

export interface Expense {
  id: ID
  title: string
  categoryId: ID
  statusId: ID
  /** Valor previsto ou fechado. */
  value: number
  /** Quanto já foi pago. */
  paid: number
  quotes: Quote[]
  chosenQuoteId?: ID
  notes: string
  updatedAt: string
}

/** De onde vem o valor atual da meta: digitado à mão ou calculado pelo app. */
export type GoalLink = '' | 'guests' | 'committed' | 'paid' | 'tasksDone'

export interface Goal {
  id: ID
  title: string
  target: number
  current: number
  link: GoalLink
  /** Meta do tipo "não passar de" (ex.: até 150 convidados, até R$ 30 mil). */
  limit: boolean
  unit: string
  deadline: string
  notes: string
  updatedAt: string
}

export interface Task {
  id: ID
  title: string
  done: boolean
  due: string
  categoryId: ID
  owner: string
  notes: string
  updatedAt: string
}

export interface GuestGroup {
  id: ID
  name: string
  color: string
}

export interface Priority {
  id: ID
  name: string
  color: string
}

export type Rsvp = 'pendente' | 'confirmado' | 'recusou'

export interface Guest {
  id: ID
  name: string
  /** Quantas pessoas essa linha representa (ex.: casal = 2). */
  count: number
  side: string
  priorityId: ID
  groupIds: ID[]
  rsvp: Rsvp
  phone: string
  notes: string
  updatedAt: string
}

/** Itens do "o que já temos" (igreja, local, cerimonialista...). */
export interface HaveItem {
  id: ID
  title: string
  have: boolean
  detail: string
  notes: string
  updatedAt: string
}

export interface WeddingData {
  version: 1
  updatedAt: string
  settings: Settings
  categories: Category[]
  statuses: Status[]
  expenses: Expense[]
  goals: Goal[]
  tasks: Task[]
  groups: GuestGroup[]
  priorities: Priority[]
  guests: Guest[]
  haves: HaveItem[]
}

export type CollectionKey = Exclude<keyof WeddingData, 'version' | 'updatedAt' | 'settings'>
export type ItemOf<K extends CollectionKey> = WeddingData[K][number]
