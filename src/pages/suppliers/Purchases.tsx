import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import { createPurchase } from '../../services/purchases'
import type { Product, Purchase, PurchaseItem, Supplier } from '../../types'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'

export default function Purchases() {
  const { tenantId, tenant, currentUser } = useAuth()
  const { data: purchases, loading } = useCollection<Purchase>(tenantId, 'purchases')
  const { data: suppliers } = useCollection<Supplier>(tenantId, 'suppliers', 'name', 'asc')
  const { data: products } = useCollection<Product>(tenantId, 'products', 'name', 'asc')

  const [modalOpen, setModalOpen] = useState(false)
  const [supplierId, setSupplierId] = useState('')
  const [items, setItems] = useState<PurchaseItem[]>([])
  const [saving, setSaving] = useState(false)

  const total = useMemo(
    () => items.reduce((sum, it) => sum + it.quantity * it.unitCost, 0),
    [items],
  )

  function openCreate() {
    setSupplierId(suppliers[0]?.id ?? '')
    setItems([])
    setModalOpen(true)
  }

  function addItem() {
    const p = products[0]
    if (!p) return
    setItems((prev) => [
      ...prev,
      { productId: p.id, productName: p.name, quantity: 1, unitCost: p.purchasePrice },
    ])
  }

  function updateItem(index: number, patch: Partial<PurchaseItem>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)))
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!tenantId || !currentUser || items.length === 0) return
    const supplier = suppliers.find((s) => s.id === supplierId)
    setSaving(true)
    try {
      await createPurchase(tenantId, {
        supplierId,
        supplierName: supplier?.name ?? '',
        items,
        createdBy: currentUser.uid,
      })
      setModalOpen(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ferro-900 dark:text-ferro-50">
            Compras y Entradas de Mercadería
          </h1>
          <p className="text-sm text-ferro-500 dark:text-ferro-400">
            Registrar una compra incrementa el stock automáticamente.
          </p>
        </div>
        <Button onClick={openCreate} disabled={suppliers.length === 0 || products.length === 0}>
          <Plus size={16} /> Nueva compra
        </Button>
      </div>

      {(suppliers.length === 0 || products.length === 0) && (
        <p className="mb-4 text-sm text-ferro-500">
          Necesitas al menos un proveedor y un producto creados para registrar una compra.
        </p>
      )}

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ferro-200 dark:border-ferro-800 text-xs uppercase text-ferro-500">
            <tr>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Proveedor</th>
              <th className="px-4 py-3">Ítems</th>
              <th className="px-4 py-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-ferro-400">
                  Cargando...
                </td>
              </tr>
            )}
            {!loading && purchases.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-ferro-400">
                  Aún no hay compras registradas.
                </td>
              </tr>
            )}
            {purchases.map((p) => (
              <tr key={p.id} className="border-b border-ferro-100 dark:border-ferro-800/60">
                <td className="px-4 py-3 text-ferro-500">
                  {new Date(p.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 font-medium text-ferro-900 dark:text-ferro-100">
                  {p.supplierName}
                </td>
                <td className="px-4 py-3 text-ferro-500">{p.items.length} productos</td>
                <td className="px-4 py-3 font-semibold">
                  {tenant?.currency} {p.total.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva compra"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving || items.length === 0}>
              {saving ? 'Guardando...' : `Guardar compra (${tenant?.currency} ${total.toLocaleString()})`}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Select
            label="Proveedor"
            required
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
          >
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-ferro-500">Productos comprados</p>
              <Button type="button" variant="secondary" onClick={addItem}>
                <Plus size={14} /> Agregar ítem
              </Button>
            </div>
            {items.map((item, index) => (
              <div key={index} className="flex items-end gap-2 rounded-lg border border-ferro-200 dark:border-ferro-700 p-2">
                <Select
                  label="Producto"
                  className="flex-1"
                  value={item.productId}
                  onChange={(e) => {
                    const p = products.find((pr) => pr.id === e.target.value)
                    updateItem(index, {
                      productId: e.target.value,
                      productName: p?.name ?? '',
                      unitCost: p?.purchasePrice ?? item.unitCost,
                    })
                  }}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </Select>
                <div className="w-24">
                  <label className="text-xs font-medium text-ferro-500">Cantidad</label>
                  <input
                    type="number"
                    min={1}
                    className="w-full rounded-lg border border-ferro-200 dark:border-ferro-700 bg-white dark:bg-ferro-900 px-2 py-2 text-sm"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
                  />
                </div>
                <div className="w-28">
                  <label className="text-xs font-medium text-ferro-500">Costo unit.</label>
                  <input
                    type="number"
                    min={0}
                    className="w-full rounded-lg border border-ferro-200 dark:border-ferro-700 bg-white dark:bg-ferro-900 px-2 py-2 text-sm"
                    value={item.unitCost}
                    onChange={(e) => updateItem(index, { unitCost: Number(e.target.value) })}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="rounded p-2 text-ferro-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {items.length === 0 && (
              <p className="py-4 text-center text-sm text-ferro-400">
                Agrega al menos un producto a la compra.
              </p>
            )}
          </div>
        </form>
      </Modal>
    </div>
  )
}
