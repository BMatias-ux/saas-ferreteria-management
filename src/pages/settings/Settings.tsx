import { useState } from 'react'
import { AlertOctagon, Store, Users, Save } from 'lucide-react'
import { updateDoc } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import { tenantDoc, userDoc } from '../../firebase/paths'
import { deleteTenantAndAccount } from '../../services/tenant'
import type { Role, TenantUser } from '../../types'
import { ROLE_LABELS } from '../../config/roles'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'

export default function Settings() {
  const { tenant, tenantId, profile, currentUser, logout } = useAuth()
  const navigate = useNavigate()
  const { data: users } = useCollection<TenantUser>(tenantId, 'users', 'createdAt', 'asc')

  const [businessName, setBusinessName] = useState(tenant?.businessName ?? '')
  const [currency, setCurrency] = useState(tenant?.currency ?? 'CLP')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savedMsg, setSavedMsg] = useState(false)

  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault()
    if (!tenantId) return
    setSavingProfile(true)
    try {
      await updateDoc(tenantDoc(tenantId), { businessName, currency })
      setSavedMsg(true)
      setTimeout(() => setSavedMsg(false), 2000)
    } finally {
      setSavingProfile(false)
    }
  }

  async function handleRoleChange(userId: string, role: Role) {
    if (!tenantId) return
    await updateDoc(userDoc(tenantId, userId), { role })
  }

  async function handleDeleteAccount() {
    if (!tenantId || !currentUser || confirmText !== 'ELIMINAR') return
    setDeleting(true)
    setDeleteError(null)
    try {
      await deleteTenantAndAccount(tenantId, currentUser)
      navigate('/login', { replace: true })
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar la cuenta. Es posible que debas volver a iniciar sesión recientemente.',
      )
      setDeleting(false)
    }
  }

  const isAdmin = profile?.role === 'admin'

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-xl font-bold text-ferro-900 dark:text-ferro-50">Configuración</h1>

      <Card className="p-5">
        <div className="mb-4 flex items-center gap-2">
          <Store size={18} className="text-orange-500" />
          <h2 className="font-semibold text-ferro-900 dark:text-ferro-50">
            Perfil de la ferretería
          </h2>
        </div>
        <form onSubmit={handleProfileSave} className="flex flex-col gap-3">
          <Input
            label="Nombre del negocio"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            disabled={!isAdmin}
          />
          <Select
            label="Moneda"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            disabled={!isAdmin}
          >
            {['CLP', 'MXN', 'ARS', 'COP', 'PEN', 'USD'].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          {isAdmin && (
            <Button type="submit" disabled={savingProfile} className="w-fit">
              <Save size={14} /> {savingProfile ? 'Guardando...' : savedMsg ? 'Guardado ✓' : 'Guardar'}
            </Button>
          )}
        </form>
      </Card>

      {isAdmin && (
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Users size={18} className="text-orange-500" />
            <h2 className="font-semibold text-ferro-900 dark:text-ferro-50">
              Usuarios del equipo
            </h2>
          </div>
          <div className="flex flex-col gap-2">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-medium text-ferro-800 dark:text-ferro-100">
                    {u.displayName || u.email}
                  </p>
                  <p className="text-xs text-ferro-400">{u.email}</p>
                </div>
                {u.uid === currentUser?.uid ? (
                  <Badge tone="orange">{ROLE_LABELS[u.role]} (tú)</Badge>
                ) : (
                  <Select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                    className="w-40"
                  >
                    {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </Select>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {isAdmin && (
        <Card className="border-red-300 dark:border-red-900 p-5">
          <div className="mb-2 flex items-center gap-2 text-red-600">
            <AlertOctagon size={18} />
            <h2 className="font-semibold">Zona de peligro</h2>
          </div>
          <p className="mb-3 text-sm text-ferro-500 dark:text-ferro-400">
            Elimina permanentemente tu ferretería y todos sus datos: productos, clientes,
            ventas, compras y tu cuenta de usuario. Esta acción no se puede deshacer.
          </p>
          <Button variant="danger" onClick={() => setDeleteModalOpen(true)}>
            Eliminar cuenta y todos los datos
          </Button>
        </Card>
      )}

      <button
        onClick={() => logout()}
        className="text-sm text-ferro-400 hover:text-ferro-600 dark:hover:text-ferro-200"
      >
        Cerrar sesión
      </button>

      <Modal
        open={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false)
          setConfirmText('')
          setDeleteError(null)
        }}
        title="Eliminar cuenta permanentemente"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteAccount}
              disabled={confirmText !== 'ELIMINAR' || deleting}
            >
              {deleting ? 'Eliminando...' : 'Eliminar definitivamente'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300">
            Esta acción borrará irreversiblemente todos los productos, clientes, proveedores,
            compras, ventas, envíos y sesiones de caja de{' '}
            <strong>{tenant?.businessName}</strong>, y eliminará tu cuenta de acceso. No hay
            forma de recuperar esta información.
          </p>
          <Input
            label='Escribe "ELIMINAR" para confirmar'
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
          />
          {deleteError && <p className="text-sm text-red-600">{deleteError}</p>}
        </div>
      </Modal>
    </div>
  )
}
