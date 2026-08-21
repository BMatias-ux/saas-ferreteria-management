import {
  arrayUnion,
  doc,
  increment,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { cashSessionDoc, clientDoc, productDoc, salesCol, tenantDoc } from '../firebase/paths'
import type { CashMovement, PaymentMethod, Sale, SaleItem, SaleType } from '../types'

export async function createSale(
  tenantId: string,
  input: {
    type: SaleType
    clientId: string | null
    clientName: string
    items: SaleItem[]
    paymentMethod: PaymentMethod
    cashSessionId: string | null
    createdBy: string
  },
) {
  const total = input.items.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0)
  const saleRef = doc(salesCol(tenantId))

  await runTransaction(db, async (tx) => {
    const isRealSale = input.type === 'sale'

    if (isRealSale) {
      for (const item of input.items) {
        tx.update(productDoc(tenantId, item.productId), {
          stock: increment(-item.quantity),
          updatedAt: Date.now(),
        })
      }

      if (input.paymentMethod === 'cash' && input.cashSessionId) {
        const movement: CashMovement = {
          id: crypto.randomUUID(),
          type: 'sale',
          amount: total,
          method: 'cash',
          concept: `Venta ${input.clientName || 'mostrador'}`,
          refId: saleRef.id,
          createdAt: Date.now(),
        }
        tx.update(cashSessionDoc(tenantId, input.cashSessionId), {
          movements: arrayUnion(movement),
        })
      }

      if (input.paymentMethod === 'credit' && input.clientId) {
        tx.update(clientDoc(tenantId, input.clientId), {
          balance: increment(-total),
        })
      }

      tx.update(tenantDoc(tenantId), {
        transactionCount: increment(1),
        lastActivityAt: serverTimestamp(),
      })
    }

    const sale: Omit<Sale, 'id'> = {
      type: input.type,
      clientId: input.clientId,
      clientName: input.clientName,
      items: input.items,
      total,
      paymentMethod: input.paymentMethod,
      cashSessionId: isRealSale ? input.cashSessionId : null,
      createdAt: Date.now(),
      createdBy: input.createdBy,
    }
    tx.set(saleRef, sale)
  })

  return { id: saleRef.id, total }
}
