import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CheckCircle2, Circle, Package, Users, AlertTriangle, TrendingUp } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useCollection } from '../hooks/useCollection'
import type { Client, Product, Sale, Supplier } from '../types'
import { Card } from '../components/ui/Card'

export default function Dashboard() {
  const { tenant } = useAuth()
  const tenantId = tenant?.id
  const { data: products, loading: productsLoading } = useCollection<Product>(tenantId, 'products')
  const { data: clients } = useCollection<Client>(tenantId, 'clients')
  const { data: suppliers } = useCollection<Supplier>(tenantId, 'suppliers')
  const { data: sales, loading: salesLoading } = useCollection<Sale>(tenantId, 'sales')

  const isDayZero = !productsLoading && products.length === 0

  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length
  const salesOnly = sales.filter((s) => s.type === 'sale')
  const todayTotal = useMemo(() => {
    const startOfDay = new Date().setHours(0, 0, 0, 0)
    return salesOnly
      .filter((s) => s.createdAt >= startOfDay)
      .reduce((sum, s) => sum + s.total, 0)
  }, [salesOnly])

  const chartData = useMemo(() => {
    const days: { key: string; label: string; total: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      d.setHours(0, 0, 0, 0)
      days.push({
        key: d.toDateString(),
        label: d.toLocaleDateString('es', { weekday: 'short' }),
        total: 0,
      })
    }
    for (const s of salesOnly) {
      const key = new Date(s.createdAt).toDateString()
      const day = days.find((d) => d.key === key)
      if (day) day.total += s.total
    }
    return days
  }, [salesOnly])

  if (isDayZero) {
    const steps = [
      { label: 'Configurar el perfil de tu ferretería', done: true, to: '/settings' },
      { label: 'Crear tu primer producto', done: products.length > 0, to: '/products' },
      {
        label: 'Añadir tu primer cliente o proveedor',
        done: clients.length > 0 || suppliers.length > 0,
        to: '/clients',
      },
    ]
    return (
      <div className="mx-auto max-w-lg py-10">
        <Card className="p-8 text-center">
          <h1 className="mb-2 text-xl font-bold text-ferro-900 dark:text-ferro-50">
            ¡Bienvenido a {tenant?.businessName}!
          </h1>
          <p className="mb-6 text-sm text-ferro-500 dark:text-ferro-400">
            Completa estos pasos para comenzar a operar tu ferretería.
          </p>
          <div className="flex flex-col gap-3 text-left">
            {steps.map((step) => (
              <Link
                key={step.label}
                to={step.to}
                className="flex items-center gap-3 rounded-lg border border-ferro-200 dark:border-ferro-800 p-3 hover:border-orange-400"
              >
                {step.done ? (
                  <CheckCircle2 className="shrink-0 text-green-500" size={20} />
                ) : (
                  <Circle className="shrink-0 text-ferro-300" size={20} />
                )}
                <span
                  className={
                    step.done
                      ? 'text-ferro-400 line-through'
                      : 'font-medium text-ferro-800 dark:text-ferro-100'
                  }
                >
                  {step.label}
                </span>
              </Link>
            ))}
          </div>
          <Link
            to="/products"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
          >
            Crear mi primer producto
          </Link>
        </Card>
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-ferro-900 dark:text-ferro-50">Dashboard</h1>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-4">
          <div className="mb-2 flex items-center gap-2 text-ferro-500">
            <TrendingUp size={16} />
            <span className="text-xs">Ventas de hoy</span>
          </div>
          <p className="text-2xl font-bold text-ferro-900 dark:text-ferro-50">
            {tenant?.currency} {todayTotal.toLocaleString()}
          </p>
        </Card>
        <Card className="p-4">
          <div className="mb-2 flex items-center gap-2 text-ferro-500">
            <Package size={16} />
            <span className="text-xs">Productos</span>
          </div>
          <p className="text-2xl font-bold text-ferro-900 dark:text-ferro-50">
            {products.length}
          </p>
        </Card>
        <Card className="p-4">
          <div className="mb-2 flex items-center gap-2 text-ferro-500">
            <Users size={16} />
            <span className="text-xs">Clientes</span>
          </div>
          <p className="text-2xl font-bold text-ferro-900 dark:text-ferro-50">{clients.length}</p>
        </Card>
        <Card className="p-4">
          <div className="mb-2 flex items-center gap-2 text-red-500">
            <AlertTriangle size={16} />
            <span className="text-xs">Stock bajo</span>
          </div>
          <p className="text-2xl font-bold text-red-600">{lowStockCount}</p>
        </Card>
      </div>

      <Card className="p-4">
        <h2 className="mb-4 text-sm font-semibold text-ferro-700 dark:text-ferro-200">
          Ventas últimos 7 días
        </h2>
        {salesLoading ? (
          <p className="text-sm text-ferro-400">Cargando...</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-ferro-200 dark:stroke-ferro-800" />
              <XAxis dataKey="label" stroke="currentColor" fontSize={12} className="text-ferro-400" />
              <YAxis stroke="currentColor" fontSize={12} className="text-ferro-400" />
              <Tooltip
                formatter={(value) => [`${tenant?.currency} ${Number(value).toLocaleString()}`, 'Total']}
                contentStyle={{ borderRadius: 8, fontSize: 12 }}
              />
              <Bar dataKey="total" fill="#f9720d" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  )
}
