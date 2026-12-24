import { useEffect, useState, type ComponentType } from 'react'
import Scenery from './components/Scenery'
import Sidebar from './components/Sidebar'
import DienTich from './pages/DienTich'
import KhoiQuai from './pages/KhoiQuai'
import QuaiLuc from './pages/QuaiLuc'
import TangThuCac from './pages/TangThuCac'
import type { RoutePath } from './routes'
import { useHashRoute } from './useHashRoute'

const STORAGE_KEY = 'sidebar-collapsed'
// Keep in sync with the narrow-screen breakpoint in index.css.
const narrowScreen = window.matchMedia('(max-width: 720px)')

const pages: Record<RoutePath, ComponentType> = {
  'khoi-quai': KhoiQuai,
  'quai-luc': QuaiLuc,
  'dien-tich': DienTich,
  'tang-thu-cac': TangThuCac,
}

function App() {
  const route = useHashRoute()
  const [collapsed, setCollapsed] = useState(
    () => narrowScreen.matches || localStorage.getItem(STORAGE_KEY) === 'true',
  )
  const Page = pages[route.path]

  useEffect(() => {
    document.title = `${route.name} · Dịch Quán`
  }, [route])

  // On narrow screens the open menu covers the page, so it always starts closed.
  useEffect(() => {
    const onChange = () =>
      setCollapsed(
        narrowScreen.matches || localStorage.getItem(STORAGE_KEY) === 'true',
      )
    narrowScreen.addEventListener('change', onChange)
    return () => narrowScreen.removeEventListener('change', onChange)
  }, [])

  function toggleSidebar() {
    const next = !collapsed
    setCollapsed(next)
    if (!narrowScreen.matches) localStorage.setItem(STORAGE_KEY, String(next))
  }

  function closeOnNarrowScreen() {
    if (narrowScreen.matches) setCollapsed(true)
  }

  return (
    <div className={collapsed ? 'app is-collapsed' : 'app'}>
      <Sidebar
        activePath={route.path}
        collapsed={collapsed}
        onToggle={toggleSidebar}
        onNavigate={closeOnNarrowScreen}
      />
      <div className="backdrop" onClick={closeOnNarrowScreen} />
      <main>
        <Scenery />
        <header className="page-header">
          <span className="page-han han" lang="zh-Hant" aria-hidden="true">
            {route.han}
          </span>
          <h1>{route.name}</h1>
          <p>{route.description}</p>
        </header>
        <Page />
      </main>
    </div>
  )
}

export default App
