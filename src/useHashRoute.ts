import { useSyncExternalStore } from 'react'
import { routes, type Route } from './routes'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function getRoute(): Route {
  const path = window.location.hash.replace(/^#\/?/, '')
  return routes.find((route) => route.path === path) ?? routes[0]
}

export function useHashRoute() {
  return useSyncExternalStore(subscribe, getRoute)
}
