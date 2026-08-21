import { useState } from 'react'
import { Plus, Truck } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import { createDelivery, updateDeliveryStatus } from '../../services/logistics'
import type { Delivery, DeliveryStatus } from '../../types'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'

const STATUS_LABELS: Record<DeliveryStatus, string> = {
  pending: 'Pendiente',
  in_route: 'En ruta',
  delivered: 'Entregado',
  paid_on_delivery: 'Pagado contra entrega',
}

const STATUS_TONES: Record<DeliveryStatus, 'gray' | 'orange' | 'blue' | 'green'> = {
  pending: 'gray',
  in_route: 'orange',
  delivered: 'blue',
  paid_on_delivery: 'green',
}

const EMPTY_FORM = { clientName: '', address: '', amount: 0 }

export default function Logistics() {
  const { tenantId, tenant } = useAuth()
  const { data: deliveries, loading } = useCollection<Delivery>(tenantId, 'logistics')

  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!tenantId) return
    setSaving(true)
    try {
      await createDelivery(tenantId, {
        saleId: null,
        clientName: form.clientName,
        address: form.address,
        status: 'pending',
        amount: form.amount,
      })
      setModalOpen(false)
      setForm(EMPTY_FORM)
    } finally {
      setSaving(false)
    }
  }

  async function handleStatusChange(d: Delivery, status: DeliveryStatus) {
    if (!tenantId) return
    setError(null)
    try {
      await updateDeliveryStatus(tenantId, d.id, status, d.amount, d.clientName)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el estado')
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ferro-900 dark:text-ferro-50">
            Logística y Envíos
          </h1>
          <p className="text-sm text-ferro-500 dark:text-ferro-400">
            Marcar "Pagado contra entrega" registra el ingreso en la caja diaria activa.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Nuevo envío
        </Button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/20 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading && <p className="text-sm text-ferro-400">Cargando...</p>}
        {!loading && deliveries.length === 0 && (
          <p className="text-sm text-ferro-400">No hay envíos registrados.</p>
        )}
        {deliveries.map((d) => (
          <Card key={d.id} className="p-4">
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Truck size={16} className="text-orange-500" />
                <p className="font-medium text-ferro-900 dark:text-ferro-100">{d.clientName}</p>
              </div>
              <Badge tone={STATUS_TONES[d.status]}>{STATUS_LABELS[d.status]}</Badge>
            </div>
            <p className="mb-1 text-sm text-ferro-500">{d.address}</p>
            <p className="mb-3 text-sm font-semibold text-ferro-800 dark:text-ferro-200">
              {tenant?.currency} {d.amount.toLocaleString()}
            </p>
            <Select
              value={d.status}
              onChange={(e) => handleStatusChange(d, e.target.value as DeliveryStatus)}
            >
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nuevo envío"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreate} disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-3">
          <Input
            label="Cliente"
            required
            value={form.clientName}
            onChange={(e) => setForm({ ...form, clientName: e.target.value })}
          />
          <Input
            label="Dirección de entrega"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <Input
            label="Monto a cobrar"
            type="number"
            min={0}
            required
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
          />
        </form>
      </Modal>
    </div>
  )
}
