import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { deleteUser, type User } from 'firebase/auth'
import { db } from '../firebase/config'
import { TENANT_SUBCOLLECTIONS, tenantDoc, userDoc } from '../firebase/paths'
import type { Tenant } from '../types'

const TRIAL_DAYS = 14

export async function createTenant(
  ownerUid: string,
  businessName: string,
  currency: string,
  email: string,
  displayName: string,
) {
  const tenantRef = doc(collection(db, 'tenants'))
  const now = Date.now()
  const tenant: Tenant = {
    id: tenantRef.id,
    businessName,
    currency,
    status: 'trial',
    createdAt: now,
    trialEndsAt: now + TRIAL_DAYS * 24 * 60 * 60 * 1000,
    transactionCount: 0,
    subscriptionExpiresAt: null,
    ownerUid,
  }
  await setDoc(tenantRef, tenant)
  await setDoc(userDoc(tenantRef.id, ownerUid), {
    id: ownerUid,
    uid: ownerUid,
    email,
    displayName,
    role: 'admin',
    createdAt: now,
  })
  return tenantRef.id
}

const TRIAL_TRANSACTION_LIMIT = 50

export function evaluateTenantAccess(tenant: Tenant): Tenant {
  if (tenant.status === 'active') {
    if (tenant.subscriptionExpiresAt && Date.now() > tenant.subscriptionExpiresAt) {
      return { ...tenant, status: 'locked' }
    }
    return tenant
  }
  if (tenant.status === 'trial') {
    const expired = Date.now() > tenant.trialEndsAt
    const overLimit = tenant.transactionCount >= TRIAL_TRANSACTION_LIMIT
    if (expired || overLimit) {
      return { ...tenant, status: 'locked' }
    }
  }
  return tenant
}

export async function syncTenantLockState(tenant: Tenant) {
  const evaluated = evaluateTenantAccess(tenant)
  if (evaluated.status !== tenant.status) {
    await updateDoc(tenantDoc(tenant.id), { status: evaluated.status })
  }
  return evaluated
}

/** GDPR: recursive delete of every tenant subcollection, then the tenant doc and the auth user. */
export async function deleteTenantAndAccount(tenantId: string, authUser: User) {
  for (const sub of TENANT_SUBCOLLECTIONS) {
    const snap = await getDocs(collection(db, 'tenants', tenantId, sub))
    const docs = snap.docs
    const chunkSize = 400
    for (let i = 0; i < docs.length; i += chunkSize) {
      const batch = writeBatch(db)
      for (const d of docs.slice(i, i + chunkSize)) {
        batch.delete(d.ref)
      }
      await batch.commit()
    }
  }
  await deleteDoc(tenantDoc(tenantId))
  await deleteUser(authUser)
}
