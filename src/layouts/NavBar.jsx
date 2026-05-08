import { Moon, Newspaper, RefreshCcw, Satellite, Sun } from 'lucide-react'
import { useDashboard } from '../context/useDashboard'

export function NavBar() {
  const { theme, setTheme, refreshIss, refreshNews, selectedCategory } = useDashboard()
  const isDark = theme === 'dark'

  return (
    <header className="nav-shell">
      <a href="#top" className="brand-lockup" aria-label="FOAI dashboard home">
        <span className="brand-mark"><Satellite size={18} /></span>
        <span>
          <strong>Orbital Intel</strong>
          <small>ISS + News Command</small>
        </span>
      </a>

      <nav className="nav-tabs" aria-label="Dashboard sections">
        <a href="#iss">ISS</a>
        <a href="#news">News</a>
        <a href="#analytics">Analytics</a>
      </nav>

      <div className="nav-actions">
        <button className="nav-refresh-button" type="button" onClick={() => refreshIss()} aria-label="Refresh ISS telemetry">
          <RefreshCcw size={17} />
          <span>Refresh ISS</span>
        </button>
        <button
          className="nav-refresh-button hide-mobile"
          type="button"
          onClick={() => refreshNews({ category: selectedCategory, force: true })}
          aria-label="Refresh news"
        >
          <Newspaper size={17} />
          <span>Refresh News</span>
        </button>
        <button
          className="icon-button labeled-action"
          type="button"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          aria-label="Toggle theme"
          data-label={isDark ? 'Light' : 'Dark'}
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  )
}
