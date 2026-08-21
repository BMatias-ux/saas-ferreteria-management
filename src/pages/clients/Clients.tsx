import { useState } from 'react'
import { Plus, Pencil, Trash2, Wallet } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import {
  adjustClientBalance,
  createClient,
  deleteClient,
  updateClient,
} from '../../services/clients'
import type { Client } from '../../types'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'

const EMPTY_FORM = { name: '', taxId: '', phone: '' }

export default function Clients() {
  const { tenantId, tenant } = useAuth()
  const { data: clients, loading } = useCollection<Client>(tenantId, 'clients', 'name', 'asc')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const [balanceClient, setBalanceClient] = useState<Client | null>(null)
  const [balanceAmount, setBalanceAmount] = useState(0)
  const [balanceMode, setBalanceMode] = useState<'abono' | 'credito'>('abono')

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  function openEdit(c: Client) {
    setEditing(c)
    setForm({ name: c.name, taxId: c.taxId, phone: c.phone })
    setModalOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!tenantId) return
    setSaving(true)
    try {
      if (editing) {
        await updateClient(tenantId, editing.id, form)
      } else {
        await createClient(tenantId, form)
      }
      setModalOpen(false)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!tenantId) return
    if (!confirm('¿Eliminar este cliente?')) return
    await deleteClient(tenantId, id)
  }

  async function handleBalanceSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!tenantId || !balanceClient || balanceAmount <= 0) return
    const delta = balanceMode === 'abono' ? balanceAmount : -balanceAmount
    await adjustClientBalance(tenantId, balanceClient.id, delta)
    setBalanceClient(null)
    setBalanceAmount(0)
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ferro-900 dark:text-ferro-50">
            Clientes y Cuenta Corriente
          </h1>
          <p className="text-sm text-ferro-500 dark:text-ferro-400">
            {clients.length} clientes registrados
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} /> Nuevo cliente
        </Button>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ferro-200 dark:border-ferro-800 text-xs uppercase text-ferro-500">
            <tr>
              <th className="px-4 py-3">Nombre / Razón Social</th>
              <th className="px-4 py-3">RUT / ID</th>
              <th className="px-4 py-3">Teléfono</th>
              <th className="px-4 py-3">Saldo cta. corriente</th>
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
            {!loading && clients.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-ferro-400">
                  Aún no hay clientes.
                </td>
              </tr>
            )}
            {clients.map((c) => (
              <tr key={c.id} className="border-b border-ferro-100 dark:border-ferro-800/60">
                <td className="px-4 py-3 font-medium text-ferro-900 dark:text-ferro-100">
                  {c.name}
                </td>
                <td className="px-4 py-3 text-ferro-500">{c.taxId}</td>
                <td className="px-4 py-3 text-ferro-500">{c.phone}</td>
                <td className="px-4 py-3">
                  <Badge tone={c.balance > 0 ? 'green' : c.balance < 0 ? 'red' : 'gray'}>
                    {tenant?.currency} {c.balance.toLocaleString()}
                    {c.balance > 0 ? ' a favor' : c.balance < 0 ? ' en deuda' : ''}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setBalanceClient(c)
                        setBalanceMode('abono')
                        setBalanceAmount(0)
                      }}
                      className="rounded p-1.5 text-ferro-400 hover:bg-ferro-100 dark:hover:bg-ferro-800 hover:text-orange-600"
                      title="Registrar abono / crédito"
                    >
                      <Wallet size={14} />
                    </button>
                    <button
                      onClick={() => openEdit(c)}
                      className="rounded p-1.5 text-ferro-400 hover:bg-ferro-100 dark:hover:bg-ferro-800 hover:text-ferro-700"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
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
        title={editing ? 'Editar cliente' : 'Nuevo cliente'}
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
            label="Nombre / Razón Social"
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
        </form>
      </Modal>

      <Modal
        open={!!balanceClient}
        onClose={() => setBalanceClient(null)}
        title={`Movimiento de cuenta corriente — ${balanceClient?.name ?? ''}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setBalanceClient(null)}>
              Cancelar
            </Button>
            <Button onClick={handleBalanceSubmit} disabled={balanceAmount <= 0}>
              Confirmar
            </Button>
          </>
        }
      >
        <form onSubmit={handleBalanceSubmit} className="flex flex-col gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setBalanceMode('abono')}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                balanceMode === 'abono'
                  ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300'
                  : 'border-ferro-200 dark:border-ferro-700 text-ferro-500'
              }`}
            >
              Abono (saldo a favor)
            </button>
            <button
              type="button"
              onClick={() => setBalanceMode('credito')}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                balanceMode === 'credito'
                  ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'
                  : 'border-ferro-200 dark:border-ferro-700 text-ferro-500'
              }`}
            >
              Compra a crédito (deuda)
            </button>
          </div>
          <Input
            label="Monto"
            type="number"
            min={0}
            required
            value={balanceAmount}
            onChange={(e) => setBalanceAmount(Number(e.target.value))}
          />
        </form>
      </Modal>
    </div>
  )
}
