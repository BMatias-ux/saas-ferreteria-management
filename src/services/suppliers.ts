import { addDoc, deleteDoc, updateDoc } from 'firebase/firestore'
import { supplierDoc, suppliersCol } from '../firebase/paths'
import type { Supplier } from '../types'

export async function createSupplier(tenantId: string, data: Omit<Supplier, 'id' | 'createdAt'>) {
  return addDoc(suppliersCol(tenantId), { ...data, createdAt: Date.now() })
}

export async function updateSupplier(
  tenantId: string,
  id: string,
  data: Partial<Omit<Supplier, 'id' | 'createdAt'>>,
) {
  return updateDoc(supplierDoc(tenantId, id), data)
}

export async function deleteSupplier(tenantId: string, id: string) {
  return deleteDoc(supplierDoc(tenantId, id))
}
