import { useEffect, useState } from 'react'
import { onSnapshot, orderBy, query, type CollectionReference } from 'firebase/firestore'

/** Realtime listener for a top-level (non-tenant-scoped) collection, e.g. activation_codes. */
export function useTopLevelCollection<T>(
  colRef: CollectionReference,
  orderByField = 'createdAt',
  direction: 'asc' | 'desc' = 'desc',
) {
  const [data, setData] = useState<(T & { id: string })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const q = query(colRef, orderBy(orderByField, direction))
    const unsub = onSnapshot(q, (snap) => {
      setData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) })))
      setLoading(false)
    })
    return () => unsub()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colRef.path, orderByField, direction])

  return { data, loading }
}
