import { routes, type RoutePath } from '../routes'
import NavIcon from './NavIcon'
import { SidebarScenery } from './Scenery'
import Taiji from './Taiji'

type SidebarProps = {
  activePath: RoutePath
  collapsed: boolean
  onToggle: () => void
  onNavigate: () => void
}

function Sidebar({
  activePath,
  collapsed,
  onToggle,
  onNavigate,
}: SidebarProps) {
  const toggleLabel = collapsed ? 'Mở rộng menu' : 'Thu gọn menu'

  return (
    <aside className="sidebar">
      <SidebarScenery />
      <button
        type="button"
        className="brand"
        aria-expanded={!collapsed}
        aria-label={`Dịch Quán – ${toggleLabel}`}
        title={toggleLabel}
        onClick={onToggle}
      >
        <Taiji className="brand-mark" />
        <span className="sidebar-text brand-name">Dịch Quán</span>
      </button>

      <nav aria-label="Menu chính">
        <ul>
          {routes.map(({ path, name, description }) => (
            <li key={path}>
              <a
                href={`#/${path}`}
                className="nav-link"
                aria-current={path === activePath ? 'page' : undefined}
                title={collapsed ? `${name} – ${description}` : undefined}
                onClick={onNavigate}
              >
                <NavIcon path={path} />
                <span className="sidebar-text nav-name">{name}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Placeholder until sign-in is available. */}
      <div
        className="account"
        title={collapsed ? 'Khách – Chưa đăng nhập' : undefined}
      >
        <svg className="avatar" viewBox="0 0 36 36" aria-hidden="true">
          <circle cx="18" cy="14" r="5.5" />
          <path d="M7.5 30c1-6 5-9 10.5-9s9.5 3 10.5 9" />
        </svg>
        <span className="sidebar-text">
          <span className="nav-name">Khách</span>
          <span className="nav-description">Chưa đăng nhập</span>
        </span>
      </div>
    </aside>
  )
}

export default Sidebar
