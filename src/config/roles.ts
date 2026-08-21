import type { Role } from '../types'

export const ROLE_HOME: Record<Role, string> = {
  admin: '/dashboard',
  seller: '/tpv',
  stock_keeper: '/products',
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador',
  seller: 'Vendedor',
  stock_keeper: 'Almacenista',
}

/** Which roles can access each route. */
export const ROUTE_PERMISSIONS: Record<string, Role[]> = {
  '/dashboard': ['admin'],
  '/tpv': ['admin', 'seller'],
  '/products': ['admin', 'seller', 'stock_keeper'],
  '/clients': ['admin', 'seller'],
  '/suppliers': ['admin', 'stock_keeper'],
  '/purchases': ['admin', 'stock_keeper'],
  '/logistics': ['admin', 'stock_keeper'],
  '/cash': ['admin', 'seller'],
  '/settings': ['admin'],
}
