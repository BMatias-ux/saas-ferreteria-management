import { useMemo, useState } from 'react'
import { Plus, Search, ScanBarcode, Pencil, Trash2, AlertTriangle } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import { createProduct, deleteProduct, updateProduct } from '../../services/products'
import type { Product } from '../../types'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'

const EMPTY_FORM = {
  code: '',
  name: '',
  category: '',
  stock: 0,
  minStock: 0,
  purchasePrice: 0,
  salePrice: 0,
  unit: 'un',
}

export default function Products() {
  const { tenantId, profile, tenant } = useAuth()
  const { data: products, loading } = useCollection<Product>(tenantId, 'products', 'name', 'asc')
  const canEdit = profile?.role !== 'seller'

  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [scanOpen, setScanOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return products
    return products.filter(
      (p) => p.name.toLowerCase().includes(term) || p.code.toLowerCase().includes(term),
    )
  }, [products, search])

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  function openEdit(p: Product) {
    setEditing(p)
    setForm({
      code: p.code,
      name: p.name,
      category: p.category,
      stock: p.stock,
      minStock: p.minStock,
      purchasePrice: p.purchasePrice,
      salePrice: p.salePrice,
      unit: p.unit,
    })
    setModalOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!tenantId) return
    setSaving(true)
    try {
      if (editing) {
        await updateProduct(tenantId, editing.id, form)
      } else {
        await createProduct(tenantId, form)
      }
      setModalOpen(false)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!tenantId) return
    if (!confirm('¿Eliminar este producto del catálogo?')) return
    await deleteProduct(tenantId, id)
  }

  function simulateScan() {
    const fakeCode = String(Math.floor(1000000000000 + Math.random() * 8999999999999))
    setForm((f) => ({ ...f, code: fakeCode }))
    setScanOpen(false)
    setModalOpen(true)
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ferro-900 dark:text-ferro-50">
            Productos y Stock
          </h1>
          <p className="text-sm text-ferro-500 dark:text-ferro-400">
            {products.length} productos en catálogo
          </p>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setScanOpen(true)}>
              <ScanBarcode size={16} /> Escanear
            </Button>
            <Button onClick={openCreate}>
              <Plus size={16} /> Nuevo producto
            </Button>
          </div>
        )}
      </div>

      <div className="mb-4">
        <div className="relative max-w-md">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ferro-400"
          />
          <input
            className="w-full rounded-lg border border-ferro-200 dark:border-ferro-700 bg-white dark:bg-ferro-900 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="Buscar por nombre o código..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ferro-200 dark:border-ferro-800 text-xs uppercase text-ferro-500">
            <tr>
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">P. Venta</th>
              {canEdit && <th className="px-4 py-3">P. Compra</th>}
              {canEdit && <th className="px-4 py-3" />}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-ferro-400">
                  Cargando...
                </td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-ferro-400">
                  No se encontraron productos.
                </td>
              </tr>
            )}
            {filtered.map((p) => {
              const low = p.stock <= p.minStock
              return (
                <tr key={p.id} className="border-b border-ferro-100 dark:border-ferro-800/60">
                  <td className="px-4 py-3 font-mono text-xs text-ferro-500">{p.code}</td>
                  <td className="px-4 py-3 font-medium text-ferro-900 dark:text-ferro-100">
                    {p.name}
                  </td>
                  <td className="px-4 py-3 text-ferro-500">{p.category}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`flex items-center gap-1 font-semibold ${
                        low ? 'text-red-600' : 'text-ferro-700 dark:text-ferro-200'
                      }`}
                    >
                      {low && <AlertTriangle size={14} />}
                      {p.stock} {p.unit}
                    </span>
                    {low && <Badge tone="red">Stock bajo</Badge>}
                  </td>
                  <td className="px-4 py-3">
                    {tenant?.currency} {p.salePrice.toLocaleString()}
                  </td>
                  {canEdit && (
                    <td className="px-4 py-3 text-ferro-500">
                      {tenant?.currency} {p.purchasePrice.toLocaleString()}
                    </td>
                  )}
                  {canEdit && (
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => openEdit(p)}
                          className="rounded p-1.5 text-ferro-400 hover:bg-ferro-100 dark:hover:bg-ferro-800 hover:text-ferro-700"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="rounded p-1.5 text-ferro-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>

      <Modal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        title="Escanear código de barras"
        size="sm"
        footer={
          <Button onClick={simulateScan}>
            <ScanBarcode size={16} /> Simular escaneo
          </Button>
        }
      >
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <ScanBarcode size={48} className="text-orange-500" />
          <p className="text-sm text-ferro-500">
            Apunta el lector al código de barras del producto. (Simulación: se generará un código
            de ejemplo.)
          </p>
        </div>
      </Modal>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar producto' : 'Nuevo producto'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-2 gap-3">
          <Input
            label="Código / código de barras"
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
          />
          <Input
            label="Unidad de medida"
            placeholder="un, kg, m, caja"
            required
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
          />
          <Input
            label="Nombre / descripción"
            required
            className="col-span-2"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="Categoría"
            className="col-span-2"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          />
          <Input
            label="Stock actual"
            type="number"
            required
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
          />
          <Input
            label="Stock mínimo (alerta)"
            type="number"
            required
            value={form.minStock}
            onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })}
          />
          <Input
            label="Precio de compra"
            type="number"
            required
            value={form.purchasePrice}
            onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })}
          />
          <Input
            label="Precio de venta"
            type="number"
            required
            value={form.salePrice}
            onChange={(e) => setForm({ ...form, salePrice: Number(e.target.value) })}
          />
        </form>
      </Modal>
    </div>
  )
}
