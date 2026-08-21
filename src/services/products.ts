import { addDoc, deleteDoc, updateDoc } from 'firebase/firestore'
import { productDoc, productsCol } from '../firebase/paths'
import type { Product } from '../types'

export async function createProduct(
  tenantId: string,
  data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
) {
  const now = Date.now()
  return addDoc(productsCol(tenantId), { ...data, createdAt: now, updatedAt: now })
}

export async function updateProduct(
  tenantId: string,
  id: string,
  data: Partial<Omit<Product, 'id' | 'createdAt'>>,
) {
  return updateDoc(productDoc(tenantId, id), { ...data, updatedAt: Date.now() })
}

export async function deleteProduct(tenantId: string, id: string) {
  return deleteDoc(productDoc(tenantId, id))
}
