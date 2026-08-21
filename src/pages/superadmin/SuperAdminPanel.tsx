import { useState } from 'react'
import { ShieldCheck, Copy, Plus } from 'lucide-react'
import { activationCodesCol } from '../../firebase/paths'
import { useTopLevelCollection } from '../../hooks/useTopLevelCollection'
import { createActivationCode } from '../../services/activation'
import type { ActivationCode } from '../../types'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'

export default function SuperAdminPanel() {
  const { data: codes, loading } = useTopLevelCollection<ActivationCode>(activationCodesCol())
  const [generating, setGenerating] = useState(false)
  const [lastGenerated, setLastGenerated] = useState<string | null>(null)

  async function handleGenerate() {
    setGenerating(true)
    try {
      const code = await createActivationCode(30)
      setLastGenerated(code.code)
    } finally {
      setGenerating(false)
    }
  }

  function copy(code: string) {
    navigator.clipboard.writeText(code).catch(() => {})
  }

  const activeCount = codes.filter((c) => c.status === 'active').length
  const usedCount = codes.filter((c) => c.status === 'used').length

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-lg bg-ferro-800 p-2">
          <ShieldCheck className="text-white" size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-ferro-900 dark:text-ferro-50">
            Panel SuperAdmin
          </h1>
          <p className="text-sm text-ferro-500 dark:text-ferro-400">
            Genera y administra códigos de activación globales.
          </p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs text-ferro-500">Códigos activos</p>
          <p className="text-2xl font-bold text-ferro-900 dark:text-ferro-50">{activeCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-ferro-500">Códigos usados</p>
          <p className="text-2xl font-bold text-ferro-900 dark:text-ferro-50">{usedCount}</p>
        </Card>
        <Card className="col-span-2 flex items-center justify-between p-4 sm:col-span-1">
          <Button onClick={handleGenerate} disabled={generating} className="w-full">
            <Plus size={16} /> {generating ? 'Generando...' : 'Generar código'}
          </Button>
        </Card>
      </div>

      {lastGenerated && (
        <div className="mb-6 flex items-center justify-between rounded-lg border border-orange-300 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800 px-4 py-3">
          <span className="font-mono text-sm font-semibold text-orange-700 dark:text-orange-300">
            {lastGenerated}
          </span>
          <button
            onClick={() => copy(lastGenerated)}
            className="flex items-center gap-1 text-xs font-medium text-orange-700 dark:text-orange-300 hover:underline"
          >
            <Copy size={12} /> Copiar
          </button>
        </div>
      )}

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ferro-200 dark:border-ferro-800 text-xs uppercase text-ferro-500">
            <tr>
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Creado</th>
              <th className="px-4 py-3">Usado por (tenant)</th>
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
            {!loading && codes.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-ferro-400">
                  Sin códigos generados aún.
                </td>
              </tr>
            )}
            {codes.map((c) => (
              <tr key={c.id} className="border-b border-ferro-100 dark:border-ferro-800/60">
                <td className="px-4 py-3 font-mono">{c.code}</td>
                <td className="px-4 py-3">
                  <Badge tone={c.status === 'active' ? 'green' : 'gray'}>
                    {c.status === 'active' ? 'Activo' : 'Usado'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-ferro-500">
                  {new Date(c.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-ferro-500">
                  {c.usedByTenantId || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
