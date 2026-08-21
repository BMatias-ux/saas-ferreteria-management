import { addDoc, arrayUnion, doc, getDocs, query, runTransaction, updateDoc, where } from 'firebase/firestore'
import { db } from '../firebase/config'
import { cashSessionsCol, deliveryDoc, logisticsCol } from '../firebase/paths'
import type { CashMovement, Delivery, DeliveryStatus } from '../types'

export async function createDelivery(
  tenantId: string,
  data: Omit<Delivery, 'id' | 'createdAt' | 'updatedAt'>,
) {
  const now = Date.now()
  return addDoc(logisticsCol(tenantId), { ...data, createdAt: now, updatedAt: now })
}

export async function updateDeliveryStatus(
  tenantId: string,
  deliveryId: string,
  status: DeliveryStatus,
  amount: number,
  clientName: string,
) {
  if (status !== 'paid_on_delivery') {
    return updateDoc(deliveryDoc(tenantId, deliveryId), { status, updatedAt: Date.now() })
  }

  // Registering "paid on delivery" must also drop the cash into the active session.
  const openQuery = query(cashSessionsCol(tenantId), where('status', '==', 'open'))
  const openSnap = await getDocs(openQuery)
  if (openSnap.empty) {
    throw new Error(
      'No hay una caja abierta. Abre la caja diaria antes de marcar entregas como pagadas.',
    )
  }
  const sessionRef = doc(db, 'tenants', tenantId, 'cash_sessions', openSnap.docs[0].id)

  await runTransaction(db, async (tx) => {
    const movement: CashMovement = {
      id: crypto.randomUUID(),
      type: 'delivery_payment',
      amount,
      method: 'cash',
      concept: `Pago contra entrega - ${clientName}`,
      refId: deliveryId,
      createdAt: Date.now(),
    }
    tx.update(sessionRef, { movements: arrayUnion(movement) })
    tx.update(deliveryDoc(tenantId, deliveryId), { status, updatedAt: Date.now() })
  })
}
