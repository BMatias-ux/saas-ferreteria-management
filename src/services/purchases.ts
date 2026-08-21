import { doc, increment, runTransaction, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import { productDoc, purchasesCol, tenantDoc } from '../firebase/paths'
import type { Purchase, PurchaseItem } from '../types'

export async function createPurchase(
  tenantId: string,
  input: {
    supplierId: string
    supplierName: string
    items: PurchaseItem[]
    createdBy: string
  },
) {
  const total = input.items.reduce((sum, it) => sum + it.quantity * it.unitCost, 0)
  const purchaseRef = doc(purchasesCol(tenantId))

  await runTransaction(db, async (tx) => {
    for (const item of input.items) {
      tx.update(productDoc(tenantId, item.productId), {
        stock: increment(item.quantity),
        updatedAt: Date.now(),
      })
    }
    const purchase: Omit<Purchase, 'id'> = {
      supplierId: input.supplierId,
      supplierName: input.supplierName,
      items: input.items,
      total,
      createdAt: Date.now(),
      createdBy: input.createdBy,
    }
    tx.set(purchaseRef, purchase)
    tx.update(tenantDoc(tenantId), {
      transactionCount: increment(1),
      lastActivityAt: serverTimestamp(),
    })
  })

  return purchaseRef.id
}
