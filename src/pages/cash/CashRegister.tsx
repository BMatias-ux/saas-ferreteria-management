import { useMemo, useState } from 'react'
import { Wallet, Plus, Minus, LockOpen, Lock, History } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useOpenCashSession } from '../../hooks/useOpenCashSession'
import { useCollection } from '../../hooks/useCollection'
import { addManualMovement, closeCashSession, computeExpectedByMethod, openCashSession } from '../../services/cash'
import type { CashSession, PaymentMethod } from '../../types'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'

const METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  card: 'Tarjeta',
  transfer: 'Transferencia',
  credit: 'Crédito',
}

export default function CashRegister() {
  const { tenantId, tenant, profile, currentUser } = useAuth()
  const { session, loading } = useOpenCashSession(tenantId)
  const { data: closedSessions } = useCollection<CashSession>(tenantId, 'cash_sessions', 'closedAt', 'desc')
  const isAdmin = profile?.role === 'admin'

  const [openModalOpen, setOpenModalOpen] = useState(false)
  const [openingAmount, setOpeningAmount] = useState(0)

  const [movementModalOpen, setMovementModalOpen] = useState(false)
  const [movementType, setMovementType] = useState<'income' | 'expense'>('income')
  const [movementAmount, setMovementAmount] = useState(0)
  const [movementConcept, setMovementConcept] = useState('')
  const [movementMethod, setMovementMethod] = useState<PaymentMethod>('cash')

  const [closeModalOpen, setCloseModalOpen] = useState(false)
  const [countedAmount, setCountedAmount] = useState(0)
  const [saving, setSaving] = useState(false)

  const expected = useMemo(() => (session ? computeExpectedByMethod(session) : null), [session])
  const history = useMemo(
    () => closedSessions.filter((s) => s.status === 'closed'),
    [closedSessions],
  )

  async function handleOpen(e: React.FormEvent) {
    e.preventDefault()
    if (!tenantId || !currentUser) return
    setSaving(true)
    try {
      await openCashSession(tenantId, openingAmount, currentUser.uid)
      setOpenModalOpen(false)
      setOpeningAmount(0)
    } finally {
      setSaving(false)
    }
  }

  async function handleAddMovement(e: React.FormEvent) {
    e.preventDefault()
    if (!tenantId || !session || movementAmount <= 0) return
    setSaving(true)
    try {
      await addManualMovement(tenantId, session.id, {
        type: movementType,
        amount: movementAmount,
        method: movementMethod,
        concept: movementConcept,
      })
      setMovementModalOpen(false)
      setMovementAmount(0)
      setMovementConcept('')
    } finally {
      setSaving(false)
    }
  }

  async function handleClose(e: React.FormEvent) {
    e.preventDefault()
    if (!tenantId || !session || !currentUser) return
    setSaving(true)
    try {
      await closeCashSession(tenantId, session.id, session, countedAmount, currentUser.uid)
      setCloseModalOpen(false)
      setCountedAmount(0)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="text-sm text-ferro-400">Cargando caja...</p>
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ferro-900 dark:text-ferro-50">Caja Diaria</h1>
          <p className="text-sm text-ferro-500 dark:text-ferro-400">
            Sesión de arqueo y control de efectivo.
          </p>
        </div>
        {!session ? (
          <Button onClick={() => setOpenModalOpen(true)}>
            <LockOpen size={16} /> Abrir caja
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setMovementModalOpen(true)}>
              <Plus size={16} /> Movimiento
            </Button>
            {isAdmin && (
              <Button variant="danger" onClick={() => setCloseModalOpen(true)}>
                <Lock size={16} /> Cerrar caja
              </Button>
            )}
          </div>
        )}
      </div>

      {!session ? (
        <Card className="flex flex-col items-center gap-2 p-10 text-center">
          <Wallet size={36} className="text-ferro-300" />
          <p className="font-medium text-ferro-700 dark:text-ferro-200">No hay una caja abierta</p>
          <p className="text-sm text-ferro-400">
            Abre la caja con un monto inicial para comenzar a registrar ventas.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="p-4">
            <p className="text-xs text-ferro-500">Apertura</p>
            <p className="text-xl font-bold text-ferro-900 dark:text-ferro-50">
              {tenant?.currency} {session.openingAmount.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-ferro-400">
              {new Date(session.openedAt).toLocaleString()}
            </p>
          </Card>
          {isAdmin && expected && (
            <Card className="p-4">
              <p className="text-xs text-ferro-500">Esperado en efectivo</p>
              <p className="text-xl font-bold text-ferro-900 dark:text-ferro-50">
                {tenant?.currency} {expected.cash.toLocaleString()}
              </p>
            </Card>
          )}
          <Card className="p-4">
            <p className="text-xs text-ferro-500">Movimientos registrados</p>
            <p className="text-xl font-bold text-ferro-900 dark:text-ferro-50">
              {session.movements.length}
            </p>
          </Card>
        </div>
      )}

      {session && (
        <Card className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ferro-200 dark:border-ferro-800 text-xs uppercase text-ferro-500">
              <tr>
                <th className="px-4 py-3">Hora</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Concepto</th>
                <th className="px-4 py-3">Método</th>
                <th className="px-4 py-3">Monto</th>
              </tr>
            </thead>
            <tbody>
              {session.movements.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-ferro-400">
                    Sin movimientos aún.
                  </td>
                </tr>
              )}
              {[...session.movements]
                .sort((a, b) => b.createdAt - a.createdAt)
                .map((m) => (
                  <tr key={m.id} className="border-b border-ferro-100 dark:border-ferro-800/60">
                    <td className="px-4 py-3 text-ferro-500">
                      {new Date(m.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={m.type === 'expense' ? 'red' : 'green'}>{m.type}</Badge>
                    </td>
                    <td className="px-4 py-3">{m.concept}</td>
                    <td className="px-4 py-3 text-ferro-500">{METHOD_LABELS[m.method]}</td>
                    <td className="px-4 py-3 font-semibold">
                      {m.type === 'expense' ? '-' : '+'}
                      {tenant?.currency} {m.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Card>
      )}

      {isAdmin && history.length > 0 && (
        <div className="mt-8">
          <div className="mb-3 flex items-center gap-2">
            <History size={16} className="text-ferro-400" />
            <h2 className="font-semibold text-ferro-900 dark:text-ferro-50">
              Historial de cierres
            </h2>
          </div>
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ferro-200 dark:border-ferro-800 text-xs uppercase text-ferro-500">
                <tr>
                  <th className="px-4 py-3">Fecha cierre</th>
                  <th className="px-4 py-3">Esperado</th>
                  <th className="px-4 py-3">Contado</th>
                  <th className="px-4 py-3">Diferencia</th>
                </tr>
              </thead>
              <tbody>
                {history.map((s) => (
                  <tr key={s.id} className="border-b border-ferro-100 dark:border-ferro-800/60">
                    <td className="px-4 py-3 text-ferro-500">
                      {s.closedAt ? new Date(s.closedAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {tenant?.currency} {(s.expectedAmount ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      {tenant?.currency} {(s.countedAmount ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        tone={
                          (s.difference ?? 0) === 0 ? 'gray' : (s.difference ?? 0) > 0 ? 'green' : 'red'
                        }
                      >
                        {tenant?.currency} {(s.difference ?? 0).toLocaleString()}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      <Modal
        open={openModalOpen}
        onClose={() => setOpenModalOpen(false)}
        title="Apertura de caja"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpenModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleOpen} disabled={saving}>
              {saving ? 'Abriendo...' : 'Abrir caja'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleOpen}>
          <Input
            label="Monto inicial en efectivo"
            type="number"
            min={0}
            required
            value={openingAmount}
            onChange={(e) => setOpeningAmount(Number(e.target.value))}
          />
        </form>
      </Modal>

      <Modal
        open={movementModalOpen}
        onClose={() => setMovementModalOpen(false)}
        title="Registrar movimiento de caja"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setMovementModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAddMovement} disabled={saving}>
              {saving ? 'Guardando...' : 'Registrar'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleAddMovement} className="flex flex-col gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMovementType('income')}
              className={`flex flex-1 items-center justify-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                movementType === 'income'
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                  : 'border-ferro-200 dark:border-ferro-700 text-ferro-500'
              }`}
            >
              <Plus size={14} /> Ingreso
            </button>
            <button
              type="button"
              onClick={() => setMovementType('expense')}
              className={`flex flex-1 items-center justify-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                movementType === 'expense'
                  ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'
                  : 'border-ferro-200 dark:border-ferro-700 text-ferro-500'
              }`}
            >
              <Minus size={14} /> Egreso
            </button>
          </div>
          <Input
            label="Concepto / justificación"
            required
            value={movementConcept}
            onChange={(e) => setMovementConcept(e.target.value)}
          />
          <Select
            label="Método"
            value={movementMethod}
            onChange={(e) => setMovementMethod(e.target.value as PaymentMethod)}
          >
            {Object.entries(METHOD_LABELS)
              .filter(([v]) => v !== 'credit')
              .map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
          </Select>
          <Input
            label="Monto"
            type="number"
            min={0}
            required
            value={movementAmount}
            onChange={(e) => setMovementAmount(Number(e.target.value))}
          />
        </form>
      </Modal>

      <Modal
        open={closeModalOpen}
        onClose={() => setCloseModalOpen(false)}
        title="Cierre de caja"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCloseModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleClose} disabled={saving}>
              {saving ? 'Cerrando...' : 'Confirmar cierre'}
            </Button>
          </>
        }
      >
        {session && expected && (
          <div className="flex flex-col gap-3">
            <div className="rounded-lg bg-ferro-50 dark:bg-ferro-800/50 p-3 text-sm">
              <p className="flex justify-between">
                <span className="text-ferro-500">Efectivo esperado</span>
                <span className="font-semibold">
                  {tenant?.currency} {expected.cash.toLocaleString()}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-ferro-500">Tarjeta</span>
                <span className="font-semibold">
                  {tenant?.currency} {expected.card.toLocaleString()}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-ferro-500">Transferencia</span>
                <span className="font-semibold">
                  {tenant?.currency} {expected.transfer.toLocaleString()}
                </span>
              </p>
            </div>
            <Input
              label="Saldo contado físicamente (efectivo)"
              type="number"
              min={0}
              required
              value={countedAmount}
              onChange={(e) => setCountedAmount(Number(e.target.value))}
            />
            <p className="text-sm text-ferro-500">
              Diferencia:{' '}
              <span
                className={`font-semibold ${
                  countedAmount - expected.cash === 0
                    ? 'text-ferro-700 dark:text-ferro-200'
                    : countedAmount - expected.cash > 0
                      ? 'text-green-600'
                      : 'text-red-600'
                }`}
              >
                {tenant?.currency} {(countedAmount - expected.cash).toLocaleString()}
              </span>
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
