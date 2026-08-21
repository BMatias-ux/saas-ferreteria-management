import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  Truck,
  ClipboardList,
  Wallet,
  Settings,
  Wrench,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { ROUTE_PERMISSIONS } from '../../config/roles'
import { ADMIN_EMAIL } from '../../firebase/config'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tpv', label: 'Punto de Venta', icon: ShoppingCart },
  { to: '/products', label: 'Productos', icon: Package },
  { to: '/clients', label: 'Clientes', icon: Users },
  { to: '/suppliers', label: 'Proveedores', icon: ClipboardList },
  { to: '/purchases', label: 'Compras', icon: Package },
  { to: '/logistics', label: 'Logística', icon: Truck },
  { to: '/cash', label: 'Caja Diaria', icon: Wallet },
  { to: '/settings', label: 'Configuración', icon: Settings },
]

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { profile, tenant, currentUser } = useAuth()
  const role = profile?.role
  const isSuperAdmin = ADMIN_EMAIL && currentUser?.email === ADMIN_EMAIL

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (!role) return false
    const allowed = ROUTE_PERMISSIONS[item.to]
    return allowed?.includes(role)
  })

  return (
    <aside className="flex h-full w-64 flex-col border-r border-ferro-200 dark:border-ferro-800 bg-white dark:bg-ferro-900">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="rounded-lg bg-orange-500 p-2">
          <Wrench className="text-white" size={18} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ferro-900 dark:text-ferro-50">
            {tenant?.businessName || 'Mi Ferretería'}
          </p>
          <p className="text-xs text-ferro-400">{tenant?.currency}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {visibleItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-orange-500 text-white'
                  : 'text-ferro-600 dark:text-ferro-300 hover:bg-ferro-100 dark:hover:bg-ferro-800'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}

        {isSuperAdmin && (
          <NavLink
            to="/superadmin"
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-ferro-800 text-white'
                  : 'text-ferro-500 dark:text-ferro-400 hover:bg-ferro-100 dark:hover:bg-ferro-800'
              }`
            }
          >
            <ShieldCheck size={18} />
            SuperAdmin
          </NavLink>
        )}
      </nav>
    </aside>
  )
}
