import { useState } from 'react'
import { GalleryTab } from './components/GalleryTab'
import { OverviewTab } from './components/OverviewTab'
import { QuizTab } from './components/QuizTab'
import { UnitMixTab } from './components/UnitMixTab'
import './App.css'

const TABS = [
  { id: 'overview', label: 'Overview, Scale & Design' },
  { id: 'units', label: 'Unit Mix & Standards' },
  { id: 'gallery', label: 'Visual Gallery' },
  { id: 'quiz', label: 'Thematic Quiz' },
] as const

type TabId = (typeof TABS)[number]['id']

function App() {
  const [tab, setTab] = useState<TabId>('overview')

  return (
    <div className="app">
      <header className="site-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">K8CT1</span>
          <div>
            <p className="brand-title">Starlake The Prime</p>
            <p className="brand-sub">West Lake Edition</p>
          </div>
        </div>
        <nav className="tabs" role="tablist" aria-label="Sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              className={`tab${tab === t.id ? ' is-active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main
        className="panel"
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
      >
        {tab === 'overview' && <OverviewTab />}
        {tab === 'units' && <UnitMixTab />}
        {tab === 'gallery' && <GalleryTab />}
        {tab === 'quiz' && <QuizTab />}
      </main>

      <footer className="site-footer">
        Images are for reference only. Developed by THT Development · Constructed by Daewoo E&amp;C.
      </footer>
    </div>
  )
}

export default App
