import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import { createSupplier, deleteSupplier, updateSupplier } from '../../services/suppliers'
import type { Supplier } from '../../types'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'

const EMPTY_FORM = { name: '', taxId: '', phone: '', email: '' }

export default function Suppliers() {
  const { tenantId } = useAuth()
  const { data: suppliers, loading } = useCollection<Supplier>(tenantId, 'suppliers', 'name', 'asc')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Supplier | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  function openEdit(s: Supplier) {
    setEditing(s)
    setForm({ name: s.name, taxId: s.taxId, phone: s.phone, email: s.email })
    setModalOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!tenantId) return
    setSaving(true)
    try {
      if (editing) {
        await updateSupplier(tenantId, editing.id, form)
      } else {
        await createSupplier(tenantId, form)
      }
      setModalOpen(false)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!tenantId) return
    if (!confirm('¿Eliminar este proveedor?')) return
    await deleteSupplier(tenantId, id)
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ferro-900 dark:text-ferro-50">Proveedores</h1>
          <p className="text-sm text-ferro-500 dark:text-ferro-400">
            {suppliers.length} proveedores en tu directorio
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} /> Nuevo proveedor
        </Button>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ferro-200 dark:border-ferro-800 text-xs uppercase text-ferro-500">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">RUT / ID</th>
              <th className="px-4 py-3">Teléfono</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-ferro-400">
                  Cargando...
                </td>
              </tr>
            )}
            {!loading && suppliers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-ferro-400">
                  Aún no hay proveedores.
                </td>
              </tr>
            )}
            {suppliers.map((s) => (
              <tr key={s.id} className="border-b border-ferro-100 dark:border-ferro-800/60">
                <td className="px-4 py-3 font-medium text-ferro-900 dark:text-ferro-100">
                  {s.name}
                </td>
                <td className="px-4 py-3 text-ferro-500">{s.taxId}</td>
                <td className="px-4 py-3 text-ferro-500">{s.phone}</td>
                <td className="px-4 py-3 text-ferro-500">{s.email}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(s)}
                      className="rounded p-1.5 text-ferro-400 hover:bg-ferro-100 dark:hover:bg-ferro-800 hover:text-ferro-700"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="rounded p-1.5 text-ferro-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar proveedor' : 'Nuevo proveedor'}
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
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <Input
            label="Nombre"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="RUT / Identificación"
            value={form.taxId}
            onChange={(e) => setForm({ ...form, taxId: e.target.value })}
          />
          <Input
            label="Teléfono"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </form>
      </Modal>
    </div>
  )
}
