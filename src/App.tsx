import { useEffect, useState } from 'react'
import { useStore } from './store'
import type { Theme } from './types'
import Inicio from './pages/Inicio'
import Gastos from './pages/Gastos'
import Convidados from './pages/Convidados'
import Tarefas from './pages/Tarefas'
import Temos from './pages/Temos'
import Ajustes from './pages/Ajustes'

export type Tab = 'inicio' | 'gastos' | 'convidados' | 'tarefas' | 'temos' | 'ajustes'

const NAV: { id: Tab; label: string; icon: string }[] = [
  { id: 'inicio', label: 'Início', icon: '♡' },
  { id: 'gastos', label: 'Gastos', icon: '💰' },
  { id: 'convidados', label: 'Convidados', icon: '👥' },
  { id: 'tarefas', label: 'Tarefas', icon: '✅' },
  { id: 'temos', label: 'Já temos', icon: '⭐' },
]

const TITLES: Record<Tab, string> = {
  inicio: 'Nosso casamento',
  gastos: 'Gastos',
  convidados: 'Convidados',
  tarefas: 'Metas e tarefas',
  temos: 'O que já temos',
  ajustes: 'Ajustes',
}

const readHash = (): Tab => {
  const h = location.hash.replace('#', '') as Tab
  return h in TITLES ? h : 'inicio'
}

export default function App() {
  const [tab, setTab] = useState<Tab>(readHash)
  const { data } = useStore()
  useTheme(data.settings.theme)

  useEffect(() => {
    const onHash = () => setTab(readHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (t: Tab) => {
    location.hash = t
    window.scrollTo(0, 0)
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>{TITLES[tab]}</h1>
        <button className={`icon-btn${tab === 'ajustes' ? ' active' : ''}`} onClick={() => go('ajustes')} aria-label="Ajustes">
          ⚙︎
        </button>
      </header>
      <main>
        {tab === 'inicio' && <Inicio go={go} />}
        {tab === 'gastos' && <Gastos />}
        {tab === 'convidados' && <Convidados />}
        {tab === 'tarefas' && <Tarefas />}
        {tab === 'temos' && <Temos />}
        {tab === 'ajustes' && <Ajustes />}
      </main>
      <nav className="bottom-nav">
        {NAV.map((n) => (
          <button key={n.id} className={tab === n.id ? 'active' : ''} onClick={() => go(n.id)}>
            <span className="nav-icon" aria-hidden>
              {n.icon}
            </span>
            <span>{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

/** Aplica o tema (automático segue o celular) e guarda a escolha para evitar "piscar" ao abrir. */
function useTheme(theme: Theme) {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'auto' && mq.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#161214' : '#fbf7f4')
    }
    apply()
    localStorage.setItem('casamento:theme', theme)
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}
