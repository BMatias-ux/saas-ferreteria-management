import { addDoc, deleteDoc, increment, updateDoc } from 'firebase/firestore'
import { clientDoc, clientsCol } from '../firebase/paths'
import type { Client } from '../types'

export async function createClient(
  tenantId: string,
  data: Omit<Client, 'id' | 'createdAt' | 'balance'>,
) {
  return addDoc(clientsCol(tenantId), { ...data, balance: 0, createdAt: Date.now() })
}

export async function updateClient(
  tenantId: string,
  id: string,
  data: Partial<Omit<Client, 'id' | 'createdAt'>>,
) {
  return updateDoc(clientDoc(tenantId, id), data)
}

export async function deleteClient(tenantId: string, id: string) {
  return deleteDoc(clientDoc(tenantId, id))
}

/** Positive amount = abono (credit in favor). Negative = charge against account. */
export async function adjustClientBalance(tenantId: string, id: string, amount: number) {
  return updateDoc(clientDoc(tenantId, id), { balance: increment(amount) })
}
