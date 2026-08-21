import { addDoc, getDocs, query, runTransaction, where } from 'firebase/firestore'
import { db } from '../firebase/config'
import { activationCodeDoc, activationCodesCol, tenantDoc } from '../firebase/paths'
import type { ActivationCode } from '../types'

const SUBSCRIPTION_DAYS = 30

function randomSegment(len: number) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export function generateCodeString() {
  return `FERRE-${randomSegment(4)}-${randomSegment(4)}-${randomSegment(4)}`
}

export async function createActivationCode(extensionDays = SUBSCRIPTION_DAYS) {
  const code: Omit<ActivationCode, 'id'> = {
    code: generateCodeString(),
    status: 'active',
    createdAt: Date.now(),
    usedAt: null,
    usedByTenantId: null,
    extensionDays,
  }
  const ref = await addDoc(activationCodesCol(), code)
  return { id: ref.id, ...code }
}

export async function redeemActivationCode(tenantId: string, rawCode: string) {
  const normalized = rawCode.trim().toUpperCase()
  const q = query(activationCodesCol(), where('code', '==', normalized), where('status', '==', 'active'))
  const snap = await getDocs(q)
  if (snap.empty) {
    throw new Error('Código inválido o ya utilizado.')
  }
  const codeDocRef = activationCodeDoc(snap.docs[0].id)
  const codeData = snap.docs[0].data() as Omit<ActivationCode, 'id'>

  await runTransaction(db, async (tx) => {
    const freshCode = await tx.get(codeDocRef)
    if (!freshCode.exists() || freshCode.data().status !== 'active') {
      throw new Error('Código inválido o ya utilizado.')
    }
    tx.update(codeDocRef, {
      status: 'used',
      usedAt: Date.now(),
      usedByTenantId: tenantId,
    })
    tx.update(tenantDoc(tenantId), {
      status: 'active',
      subscriptionExpiresAt: Date.now() + codeData.extensionDays * 24 * 60 * 60 * 1000,
      transactionCount: 0,
    })
  })
}
