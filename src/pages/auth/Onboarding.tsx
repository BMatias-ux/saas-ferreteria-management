import { useState } from 'react'
import { Store } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'

const CURRENCIES = [
  { code: 'CLP', label: 'CLP - Peso chileno' },
  { code: 'MXN', label: 'MXN - Peso mexicano' },
  { code: 'ARS', label: 'ARS - Peso argentino' },
  { code: 'COP', label: 'COP - Peso colombiano' },
  { code: 'PEN', label: 'PEN - Sol peruano' },
  { code: 'USD', label: 'USD - Dólar estadounidense' },
]

export default function Onboarding() {
  const { completeOnboarding, logout } = useAuth()
  const [businessName, setBusinessName] = useState('')
  const [currency, setCurrency] = useState('CLP')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await completeOnboarding(businessName, currency)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo configurar tu ferretería')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ferro-100 dark:bg-ferro-950 px-4">
      <Card className="w-full max-w-md p-8">
        <div className="flex flex-col items-center gap-2 mb-6 text-center">
          <div className="rounded-xl bg-orange-500 p-3">
            <Store className="text-white" size={24} />
          </div>
          <h1 className="text-lg font-bold text-ferro-900 dark:text-ferro-50">
            Configura tu ferretería
          </h1>
          <p className="text-sm text-ferro-500 dark:text-ferro-400">
            Un último paso antes de empezar a vender
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            id="businessName"
            label="Nombre de tu ferretería"
            placeholder="Ferretería El Tornillo"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
          />
          <Select
            id="currency"
            label="Moneda local"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </Select>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creando...' : 'Comenzar a usar el sistema'}
          </Button>
        </form>

        <button
          onClick={() => logout()}
          className="mt-4 w-full text-center text-xs text-ferro-400 hover:text-ferro-600"
        >
          Cerrar sesión
        </button>
      </Card>
    </div>
  )
}
