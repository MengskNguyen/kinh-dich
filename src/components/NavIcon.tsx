import type { RoutePath } from '../routes'

const paths: Record<RoutePath, string> = {
  // Trigram: yang, yin, yang
  'khoi-quai': 'M4 6h16M4 12h6.5M13.5 12H20M4 18h16',
  // Notebook and pen
  'quai-luc': 'M12 4H5v16h14v-7M18 3l3 3-9 9-4 1 1-4z',
  // Open book
  'dien-tich': 'M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2zM12 6.5v14',
  // Books on a shelf
  'tang-thu-cac': 'M3 20.5h18M5 4h4v16.5H5zM9 7h4v13.5H9zM14 7.5l3.5-1 3.5 13.2',
}

function NavIcon({ path }: { path: RoutePath }) {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[path]} />
    </svg>
  )
}

export default NavIcon
