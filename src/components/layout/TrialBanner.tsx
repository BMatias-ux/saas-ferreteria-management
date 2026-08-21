import { Link } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const TRIAL_TRANSACTION_LIMIT = 50

export function TrialBanner() {
  const { tenant } = useAuth()
  if (!tenant || tenant.status !== 'trial') return null

  const daysLeft = Math.max(
    0,
    Math.ceil((tenant.trialEndsAt - Date.now()) / (24 * 60 * 60 * 1000)),
  )
  const txLeft = Math.max(0, TRIAL_TRANSACTION_LIMIT - tenant.transactionCount)

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 bg-orange-500 px-4 py-2 text-sm text-white">
      <div className="flex items-center gap-2">
        <AlertTriangle size={16} />
        <span>
          Estás en periodo de prueba: <strong>{daysLeft} días</strong> o{' '}
          <strong>{txLeft} transacciones</strong> restantes.
        </span>
      </div>
      <Link to="/settings" className="font-semibold underline underline-offset-2">
        Activar plan completo
      </Link>
    </div>
  )
}
