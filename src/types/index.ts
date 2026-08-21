export type Role = 'admin' | 'seller' | 'stock_keeper'

export type TenantStatus = 'trial' | 'active' | 'locked'

export interface Tenant {
  id: string
  businessName: string
  currency: string
  status: TenantStatus
  createdAt: number
  trialEndsAt: number
  transactionCount: number
  subscriptionExpiresAt?: number | null
  ownerUid: string
}

export interface TenantUser {
  id: string
  uid: string
  email: string
  displayName: string
  role: Role
  createdAt: number
}

export interface Product {
  id: string
  code: string
  name: string
  category: string
  stock: number
  minStock: number
  purchasePrice: number
  salePrice: number
  unit: string
  createdAt: number
  updatedAt: number
}

export interface Client {
  id: string
  name: string
  taxId: string
  phone: string
  balance: number
  createdAt: number
}

export interface Supplier {
  id: string
  name: string
  taxId: string
  phone: string
  email: string
  createdAt: number
}

export interface PurchaseItem {
  productId: string
  productName: string
  quantity: number
  unitCost: number
}

export interface Purchase {
  id: string
  supplierId: string
  supplierName: string
  items: PurchaseItem[]
  total: number
  createdAt: number
  createdBy: string
}

export type SaleType = 'sale' | 'quote'
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'credit'

export interface SaleItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
}

export interface Sale {
  id: string
  type: SaleType
  clientId: string | null
  clientName: string
  items: SaleItem[]
  total: number
  paymentMethod: PaymentMethod
  cashSessionId: string | null
  createdAt: number
  createdBy: string
}

export type DeliveryStatus = 'pending' | 'in_route' | 'delivered' | 'paid_on_delivery'

export interface Delivery {
  id: string
  saleId: string | null
  clientName: string
  address: string
  status: DeliveryStatus
  amount: number
  createdAt: number
  updatedAt: number
}

export type CashSessionStatus = 'open' | 'closed'

export interface CashMovement {
  id: string
  type: 'income' | 'expense' | 'sale' | 'delivery_payment'
  amount: number
  method: PaymentMethod
  concept: string
  refId?: string | null
  createdAt: number
}

export interface CashSession {
  id: string
  status: CashSessionStatus
  openingAmount: number
  openedAt: number
  openedBy: string
  closedAt?: number | null
  closedBy?: string | null
  countedAmount?: number | null
  expectedAmount?: number | null
  difference?: number | null
  movements: CashMovement[]
}

export interface ActivationCode {
  id: string
  code: string
  status: 'active' | 'used'
  createdAt: number
  usedAt?: number | null
  usedByTenantId?: string | null
  extensionDays: number
}
