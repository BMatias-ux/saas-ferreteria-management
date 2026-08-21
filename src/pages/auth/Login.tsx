import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Wrench } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'

export default function Login() {
  const { signIn, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await signIn(email, password)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
    setError(null)
    setLoading(true)
    try {
      await signInWithGoogle()
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión con Google')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ferro-100 dark:bg-ferro-950 px-4">
      <Card className="w-full max-w-sm p-8">
        <div className="flex flex-col items-center gap-2 mb-6">
          <div className="rounded-xl bg-orange-500 p-3">
            <Wrench className="text-white" size={24} />
          </div>
          <h1 className="text-lg font-bold text-ferro-900 dark:text-ferro-50">Ferretería SaaS</h1>
          <p className="text-sm text-ferro-500 dark:text-ferro-400">
            Gestión comercial e inventario
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <Input
            id="email"
            type="email"
            label="Correo electrónico"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            id="password"
            type="password"
            label="Contraseña"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={loading} className="mt-2 w-full">
            {loading ? 'Ingresando...' : 'Ingresar'}
          </Button>
        </form>

        <div className="my-4 flex items-center gap-2 text-xs text-ferro-400">
          <div className="h-px flex-1 bg-ferro-200 dark:bg-ferro-700" />
          o
          <div className="h-px flex-1 bg-ferro-200 dark:bg-ferro-700" />
        </div>

        <Button variant="secondary" onClick={handleGoogle} disabled={loading} className="w-full">
          Continuar con Google
        </Button>

        <p className="mt-6 text-center text-sm text-ferro-500 dark:text-ferro-400">
          ¿No tienes cuenta?{' '}
          <Link to="/register" className="font-medium text-orange-600 hover:underline">
            Regístrate
          </Link>
        </p>
      </Card>
    </div>
  )
}
