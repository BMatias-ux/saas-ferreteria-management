import { useState } from 'react'
import { Lock, Mail, Landmark, LogOut } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { redeemActivationCode } from '../services/activation'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card } from '../components/ui/Card'

export default function LockedScreen() {
  const { tenant, logout } = useAuth()
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleActivate(e: React.FormEvent) {
    e.preventDefault()
    if (!tenant) return
    setError(null)
    setLoading(true)
    try {
      await redeemActivationCode(tenant.id, code)
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo activar el código')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ferro-950 px-4 py-10 text-ferro-100">
      <Card className="w-full max-w-lg border-ferro-800 bg-ferro-900 p-8">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="rounded-full bg-orange-500/10 p-4">
            <Lock className="text-orange-500" size={28} />
          </div>
          <h1 className="text-xl font-bold text-white">Tu periodo de prueba ha finalizado</h1>
          <p className="text-sm text-ferro-400">
            Para seguir usando {tenant?.businessName || 'tu sistema'}, activa tu plan realizando
            la transferencia y canjeando tu código de activación.
          </p>
        </div>

        <div className="mb-6 space-y-3 rounded-lg border border-ferro-800 bg-ferro-950 p-4 text-sm">
          <div className="flex items-start gap-3">
            <Landmark size={16} className="mt-0.5 shrink-0 text-orange-500" />
            <div>
              <p className="font-medium text-ferro-100">Datos de transferencia</p>
              <p className="text-ferro-400">
                Banco Ejemplo · Cuenta Corriente 000-123456-7 · Titular: App M Digital SpA · RUT
                76.123.456-7
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail size={16} className="mt-0.5 shrink-0 text-orange-500" />
            <div>
              <p className="font-medium text-ferro-100">Envía tu comprobante</p>
              <p className="text-ferro-400">soporte@appmdigital.com</p>
            </div>
          </div>
        </div>

        {success ? (
          <div className="rounded-lg bg-green-900/30 border border-green-700 p-4 text-center text-sm text-green-300">
            ¡Código activado! Tu sistema ha sido desbloqueado. Recarga la página si no ves los
            cambios de inmediato.
          </div>
        ) : (
          <form onSubmit={handleActivate} className="flex flex-col gap-3">
            <Input
              label="Código de activación"
              placeholder="FERRE-XXXX-XXXX-XXXX"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              className="text-center font-mono tracking-widest uppercase"
            />
            {error && <p className="text-sm text-red-400">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Validando...' : 'Activar plan'}
            </Button>
          </form>
        )}

        <button
          onClick={() => logout()}
          className="mt-6 flex w-full items-center justify-center gap-1 text-xs text-ferro-500 hover:text-ferro-300"
        >
          <LogOut size={12} /> Cerrar sesión
        </button>
      </Card>
    </div>
  )
}
