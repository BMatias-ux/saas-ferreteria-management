import { collection, doc } from 'firebase/firestore'
import { db } from './config'

export const tenantsCol = () => collection(db, 'tenants')
export const tenantDoc = (tenantId: string) => doc(db, 'tenants', tenantId)

export const usersCol = (tenantId: string) => collection(db, 'tenants', tenantId, 'users')
export const userDoc = (tenantId: string, userId: string) =>
  doc(db, 'tenants', tenantId, 'users', userId)

export const productsCol = (tenantId: string) => collection(db, 'tenants', tenantId, 'products')
export const productDoc = (tenantId: string, id: string) =>
  doc(db, 'tenants', tenantId, 'products', id)

export const clientsCol = (tenantId: string) => collection(db, 'tenants', tenantId, 'clients')
export const clientDoc = (tenantId: string, id: string) =>
  doc(db, 'tenants', tenantId, 'clients', id)

export const suppliersCol = (tenantId: string) => collection(db, 'tenants', tenantId, 'suppliers')
export const supplierDoc = (tenantId: string, id: string) =>
  doc(db, 'tenants', tenantId, 'suppliers', id)

export const purchasesCol = (tenantId: string) => collection(db, 'tenants', tenantId, 'purchases')
export const purchaseDoc = (tenantId: string, id: string) =>
  doc(db, 'tenants', tenantId, 'purchases', id)

export const salesCol = (tenantId: string) => collection(db, 'tenants', tenantId, 'sales')
export const saleDoc = (tenantId: string, id: string) => doc(db, 'tenants', tenantId, 'sales', id)

export const logisticsCol = (tenantId: string) => collection(db, 'tenants', tenantId, 'logistics')
export const deliveryDoc = (tenantId: string, id: string) =>
  doc(db, 'tenants', tenantId, 'logistics', id)

export const cashSessionsCol = (tenantId: string) =>
  collection(db, 'tenants', tenantId, 'cash_sessions')
export const cashSessionDoc = (tenantId: string, id: string) =>
  doc(db, 'tenants', tenantId, 'cash_sessions', id)

export const activationCodesCol = () => collection(db, 'activation_codes')
export const activationCodeDoc = (id: string) => doc(db, 'activation_codes', id)

export const TENANT_SUBCOLLECTIONS = [
  'products',
  'clients',
  'suppliers',
  'purchases',
  'sales',
  'logistics',
  'cash_sessions',
  'users',
] as const
