import { addDoc, arrayUnion, getDocs, query, updateDoc, where } from 'firebase/firestore'
import { cashSessionDoc, cashSessionsCol } from '../firebase/paths'
import type { CashMovement, CashSession, PaymentMethod } from '../types'

export async function getOpenSession(tenantId: string) {
  const q = query(cashSessionsCol(tenantId), where('status', '==', 'open'))
  const snap = await getDocs(q)
  if (snap.empty) return null
  return { id: snap.docs[0].id, ...(snap.docs[0].data() as Omit<CashSession, 'id'>) }
}

export async function openCashSession(tenantId: string, openingAmount: number, openedBy: string) {
  const session: Omit<CashSession, 'id'> = {
    status: 'open',
    openingAmount,
    openedAt: Date.now(),
    openedBy,
    movements: [],
  }
  const ref = await addDoc(cashSessionsCol(tenantId), session)
  return ref.id
}

export async function addManualMovement(
  tenantId: string,
  sessionId: string,
  input: { type: 'income' | 'expense'; amount: number; method: PaymentMethod; concept: string },
) {
  const movement: CashMovement = {
    id: crypto.randomUUID(),
    type: input.type,
    amount: input.amount,
    method: input.method,
    concept: input.concept,
    createdAt: Date.now(),
  }
  return updateDoc(cashSessionDoc(tenantId, sessionId), { movements: arrayUnion(movement) })
}

export function computeExpectedByMethod(session: CashSession) {
  const totals: Record<PaymentMethod, number> = { cash: 0, card: 0, transfer: 0, credit: 0 }
  totals.cash += session.openingAmount
  for (const m of session.movements) {
    const sign = m.type === 'expense' ? -1 : 1
    totals[m.method] += sign * m.amount
  }
  return totals
}

export async function closeCashSession(
  tenantId: string,
  sessionId: string,
  session: CashSession,
  countedAmount: number,
  closedBy: string,
) {
  const expected = computeExpectedByMethod(session).cash
  const difference = countedAmount - expected
  return updateDoc(cashSessionDoc(tenantId, sessionId), {
    status: 'closed',
    closedAt: Date.now(),
    closedBy,
    countedAmount,
    expectedAmount: expected,
    difference,
  })
}
