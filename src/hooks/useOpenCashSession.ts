import { useEffect, useState } from 'react'
import { onSnapshot, query, where } from 'firebase/firestore'
import { cashSessionsCol } from '../firebase/paths'
import type { CashSession } from '../types'

export function useOpenCashSession(tenantId: string | null | undefined) {
  const [session, setSession] = useState<CashSession | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!tenantId) {
      setSession(null)
      setLoading(false)
      return
    }
    setLoading(true)
    const q = query(cashSessionsCol(tenantId), where('status', '==', 'open'))
    const unsub = onSnapshot(q, (snap) => {
      if (snap.empty) {
        setSession(null)
      } else {
        const d = snap.docs[0]
        setSession({ id: d.id, ...(d.data() as Omit<CashSession, 'id'>) })
      }
      setLoading(false)
    })
    return () => unsub()
  }, [tenantId])

  return { session, loading }
}
