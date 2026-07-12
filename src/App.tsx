import { useEffect, useState } from 'react'
import './App.css'

type SlotState = 'mounted' | 'idle' | 'loading'

type WidgetSlot = {
  id: string
  name: string
  state: SlotState
}

const INITIAL_SLOTS: WidgetSlot[] = [
  { id: 'overview', name: 'Overview', state: 'mounted' },
  { id: 'metrics', name: 'Live Metrics', state: 'mounted' },
  { id: 'activity', name: 'Activity Feed', state: 'idle' },
  { id: 'plugins', name: 'Plugin Remotes', state: 'idle' },
]

function nowLabel() {
  return new Date().toLocaleTimeString('ko-KR', { hour12: false })
}

export default function App() {
  const [startedAt] = useState(() => new Date())
  const [uptime, setUptime] = useState('00:00:00')
  const [slots, setSlots] = useState(INITIAL_SLOTS)
  const [logs, setLogs] = useState<string[]>([
    `[${nowLabel()}] dashboard host boot`,
    `[${nowLabel()}] shell ready on :5173`,
  ])

  useEffect(() => {
    const timer = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt.getTime()) / 1000)
      const h = String(Math.floor(elapsed / 3600)).padStart(2, '0')
      const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0')
      const s = String(elapsed % 60).padStart(2, '0')
      setUptime(`${h}:${m}:${s}`)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [startedAt])

  const mountedCount = slots.filter((slot) => slot.state === 'mounted').length

  function pushLog(message: string) {
    setLogs((prev) => [`[${nowLabel()}] ${message}`, ...prev].slice(0, 12))
  }

  function mountIdleSlots() {
    setSlots((prev) =>
      prev.map((slot) =>
        slot.state === 'idle' ? { ...slot, state: 'mounted' } : slot,
      ),
    )
    pushLog('idle widget slots mounted')
  }

  function refreshHost() {
    setSlots((prev) => prev.map((slot) => ({ ...slot, state: 'loading' })))
    pushLog('refreshing widget remotes…')
    window.setTimeout(() => {
      setSlots(INITIAL_SLOTS.map((slot) => ({ ...slot, state: 'mounted' })))
      pushLog('all remotes remounted')
    }, 650)
  }

  return (
    <div className="host">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true" />
          <div className="brand-text">
            <div className="brand-name">dashdb</div>
            <div className="brand-sub">Dashboard Host</div>
          </div>
        </div>
        <div className="status-pill" aria-live="polite">
          <span className="status-dot" />
          running · {uptime}
        </div>
      </header>

      <main className="main">
        <section className="hero">
          <h1>Dashboard Host is live</h1>
          <p>
            Shell that mounts widget remotes, tracks host health, and keeps a
            local activity log while the dashboard is running.
          </p>
        </section>

        <section className="grid" aria-label="Dashboard panels">
          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Host Health</h2>
              <span className="panel-meta">runtime</span>
            </div>
            <div className="panel-body">
              <div className="metric">
                <span className="metric-value">{uptime}</span>
                <span className="metric-label">continuous uptime</span>
              </div>
            </div>
          </article>

          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Mounted Slots</h2>
              <span className="panel-meta">widgets</span>
            </div>
            <div className="panel-body">
              <div className="metric">
                <span className="metric-value">
                  {mountedCount}/{slots.length}
                </span>
                <span className="metric-label">active remotes</span>
              </div>
            </div>
          </article>

          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Controls</h2>
              <span className="panel-meta">host</span>
            </div>
            <div className="panel-body">
              Start idle remotes or remount the full host shell.
            </div>
            <div className="actions">
              <button type="button" className="btn" onClick={mountIdleSlots}>
                Mount idle
              </button>
              <button type="button" className="btn ghost" onClick={refreshHost}>
                Refresh host
              </button>
            </div>
          </article>

          <article className="panel wide">
            <div className="panel-head">
              <h2 className="panel-title">Widget Registry</h2>
              <span className="panel-meta">slots</span>
            </div>
            <ul className="slot-list">
              {slots.map((slot) => (
                <li
                  key={slot.id}
                  className={`slot-item${slot.state === 'mounted' ? ' active' : ''}`}
                >
                  <span className="slot-name">{slot.name}</span>
                  <span
                    className={`slot-state ${slot.state === 'mounted' ? 'ok' : 'idle'}`}
                  >
                    {slot.state}
                  </span>
                </li>
              ))}
            </ul>
          </article>

          <article className="panel" style={{ gridColumn: 'span 4' }}>
            <div className="panel-head">
              <h2 className="panel-title">Host Log</h2>
              <span className="panel-meta">live</span>
            </div>
            <pre className="log">{logs.join('\n')}</pre>
          </article>
        </section>
      </main>

      <footer className="footer">
        <span>dashdb dashboard host</span>
        <span>http://localhost:5173</span>
      </footer>
    </div>
  )
}
