import { useState } from 'react'
import Overview      from './pages/Overview'
import Articles      from './pages/Articles'
import ActorMapping  from './pages/ActorMapping'
import SocialNetwork from './pages/SocialNetwork'
import './App.css'

const TABS = [
  'Overview',
  'Articles',
  'Actor Mapping (CERAH)',
  'Social Network (SNA)',
]

export default function App() {
  const [tab, setTab] = useState('Overview')

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">CERAH Power Decarbonization &amp; Media Dashboard</span>
          </div>
          <nav className="nav">
            {TABS.map(t => (
              <button
                key={t}
                className={`nav-btn ${tab === t ? 'active' : ''}`}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="main">
        {tab === 'Overview'              && <Overview />}
        {tab === 'Articles'              && <Articles />}
        {tab === 'Actor Mapping (CERAH)' && <ActorMapping />}
        {tab === 'Social Network (SNA)'  && <SocialNetwork />}
      </main>
    </div>
  )
}
