import { useEffect, useState } from 'react'
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from '../firebase/config'

/**
 * Realtime listener scoped to tenants/{tenantId}/{subcollection}.
 * Keyed by tenantId+subcollection (not by ref identity) so it doesn't
 * re-subscribe on every render.
 */
export function useCollection<T>(
  tenantId: string | null | undefined,
  subcollection: string,
  orderByField = 'createdAt',
  direction: 'asc' | 'desc' = 'desc',
) {
  const [data, setData] = useState<(T & { id: string })[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!tenantId) {
      setData([])
      setLoading(false)
      return
    }
    setLoading(true)
    const colRef = collection(db, 'tenants', tenantId, subcollection)
    let q
    try {
      q = query(colRef, orderBy(orderByField, direction))
    } catch {
      q = colRef
    }
    const unsub = onSnapshot(
      q,
      (snap) => {
        setData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) })))
        setLoading(false)
      },
      (err) => {
        setError(err)
        setLoading(false)
      },
    )
    return () => unsub()
  }, [tenantId, subcollection, orderByField, direction])

  return { data, loading, error }
}
