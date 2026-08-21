import { useMemo, useState } from 'react'
import confetti from 'canvas-confetti'
import { Search, Plus, Minus, Trash2, ShoppingCart, FileText, MessageCircle, Lock } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import { useOpenCashSession } from '../../hooks/useOpenCashSession'
import { createSale } from '../../services/sales'
import type { Client, PaymentMethod, Product, SaleItem, SaleType } from '../../types'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/Input'

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  card: 'Tarjeta',
  transfer: 'Transferencia',
  credit: 'Crédito (cta. corriente)',
}

export default function TPV() {
  const { tenantId, tenant, currentUser } = useAuth()
  const { data: products } = useCollection<Product>(tenantId, 'products', 'name', 'asc')
  const { data: clients } = useCollection<Client>(tenantId, 'clients', 'name', 'asc')
  const { session } = useOpenCashSession(tenantId)

  const [search, setSearch] = useState('')
  const [cart, setCart] = useState<SaleItem[]>([])
  const [clientId, setClientId] = useState<string>('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [checkoutType, setCheckoutType] = useState<SaleType>('sale')
  const [processing, setProcessing] = useState(false)
  const [lastQuoteText, setLastQuoteText] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return products.slice(0, 24)
    return products.filter(
      (p) => p.name.toLowerCase().includes(term) || p.code.toLowerCase().includes(term),
    )
  }, [products, search])

  const total = useMemo(() => cart.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0), [cart])
  const selectedClient = clients.find((c) => c.id === clientId)

  function addToCart(p: Product) {
    setCart((prev) => {
      const existing = prev.find((it) => it.productId === p.id)
      if (existing) {
        return prev.map((it) =>
          it.productId === p.id ? { ...it, quantity: it.quantity + 1 } : it,
        )
      }
      return [...prev, { productId: p.id, productName: p.name, quantity: 1, unitPrice: p.salePrice }]
    })
  }

  function changeQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((it) => (it.productId === productId ? { ...it, quantity: it.quantity + delta } : it))
        .filter((it) => it.quantity > 0),
    )
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((it) => it.productId !== productId))
  }

  function openCheckout(type: SaleType) {
    setCheckoutType(type)
    setCheckoutOpen(true)
  }

  function buildWhatsAppText() {
    const lines = [
      `*${tenant?.businessName || 'Ferretería'}*`,
      `Cotización para: ${selectedClient?.name || 'Cliente'}`,
      '',
      ...cart.map(
        (it) =>
          `${it.quantity} x ${it.productName} — ${tenant?.currency} ${(it.quantity * it.unitPrice).toLocaleString()}`,
      ),
      '',
      `*Total: ${tenant?.currency} ${total.toLocaleString()}*`,
    ]
    return lines.join('\n')
  }

  async function confirmCheckout() {
    if (!tenantId || !currentUser || cart.length === 0) return
    setProcessing(true)
    try {
      await createSale(tenantId, {
        type: checkoutType,
        clientId: clientId || null,
        clientName: selectedClient?.name || 'Mostrador',
        items: cart,
        paymentMethod: checkoutType === 'quote' ? 'cash' : paymentMethod,
        cashSessionId: session?.id ?? null,
        createdBy: currentUser.uid,
      })

      if (checkoutType === 'sale') {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ['#f9720d', '#ff8a2e', '#16171b'] })
        setCart([])
        setCheckoutOpen(false)
      } else {
        setLastQuoteText(buildWhatsAppText())
        setCart([])
      }
    } finally {
      setProcessing(false)
    }
  }

  function shareQuoteOnWhatsApp() {
    const text = lastQuoteText ?? buildWhatsAppText()
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const blockedForSale = checkoutType === 'sale' && !session

  return (
    <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-ferro-900 dark:text-ferro-50">
            Punto de Venta
          </h1>
          {!session && (
            <span className="flex items-center gap-1 rounded-full bg-red-100 dark:bg-red-900/30 px-3 py-1 text-xs font-medium text-red-700 dark:text-red-300">
              <Lock size={12} /> Caja cerrada
            </span>
          )}
        </div>

        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ferro-400" />
          <input
            autoFocus
            className="w-full rounded-lg border border-ferro-200 dark:border-ferro-700 bg-white dark:bg-ferro-900 py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="Buscar producto por nombre o código..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => (
            <button
              key={p.id}
              onClick={() => addToCart(p)}
              className="flex flex-col items-start gap-1 rounded-lg border border-ferro-200 dark:border-ferro-800 bg-white dark:bg-ferro-900 p-3 text-left hover:border-orange-400 hover:shadow-sm transition"
            >
              <span className="line-clamp-2 text-sm font-medium text-ferro-900 dark:text-ferro-100">
                {p.name}
              </span>
              <span className="text-xs text-ferro-400">Stock: {p.stock}</span>
              <span className="text-sm font-semibold text-orange-600">
                {tenant?.currency} {p.salePrice.toLocaleString()}
              </span>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-full py-10 text-center text-sm text-ferro-400">
              No se encontraron productos.
            </p>
          )}
        </div>
      </div>

      <Card className="flex h-fit flex-col p-4">
        <div className="mb-3 flex items-center gap-2">
          <ShoppingCart size={18} className="text-orange-500" />
          <h2 className="font-semibold text-ferro-900 dark:text-ferro-50">Carrito</h2>
        </div>

        <Select
          label="Cliente (opcional)"
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          className="mb-3"
        >
          <option value="">Cliente mostrador</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <div className="flex-1 space-y-2 overflow-y-auto max-h-[40vh]">
          {cart.length === 0 && (
            <p className="py-8 text-center text-sm text-ferro-400">El carrito está vacío.</p>
          )}
          {cart.map((it) => (
            <div key={it.productId} className="flex items-center justify-between gap-2 text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ferro-800 dark:text-ferro-100">
                  {it.productName}
                </p>
                <p className="text-xs text-ferro-400">
                  {tenant?.currency} {it.unitPrice.toLocaleString()} c/u
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => changeQty(it.productId, -1)}
                  className="rounded bg-ferro-100 dark:bg-ferro-800 p-1 text-ferro-600 dark:text-ferro-300"
                >
                  <Minus size={12} />
                </button>
                <span className="w-5 text-center">{it.quantity}</span>
                <button
                  onClick={() => changeQty(it.productId, 1)}
                  className="rounded bg-ferro-100 dark:bg-ferro-800 p-1 text-ferro-600 dark:text-ferro-300"
                >
                  <Plus size={12} />
                </button>
                <button
                  onClick={() => removeFromCart(it.productId)}
                  className="ml-1 rounded p-1 text-ferro-400 hover:text-red-600"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-ferro-200 dark:border-ferro-800 pt-3">
          <div className="mb-3 flex items-center justify-between text-base font-bold text-ferro-900 dark:text-ferro-50">
            <span>Total</span>
            <span>
              {tenant?.currency} {total.toLocaleString()}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <Button
              onClick={() => openCheckout('sale')}
              disabled={cart.length === 0}
              className="w-full"
            >
              Cobrar venta
            </Button>
            <Button
              variant="secondary"
              onClick={() => openCheckout('quote')}
              disabled={cart.length === 0}
              className="w-full"
            >
              <FileText size={16} /> Generar presupuesto
            </Button>
          </div>
        </div>
      </Card>

      <Modal
        open={checkoutOpen}
        onClose={() => {
          setCheckoutOpen(false)
          setLastQuoteText(null)
        }}
        title={checkoutType === 'sale' ? 'Confirmar venta' : 'Confirmar presupuesto'}
        footer={
          lastQuoteText ? (
            <Button onClick={shareQuoteOnWhatsApp}>
              <MessageCircle size={16} /> Compartir por WhatsApp
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setCheckoutOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={confirmCheckout} disabled={processing || blockedForSale}>
                {processing ? 'Procesando...' : 'Confirmar'}
              </Button>
            </>
          )
        }
      >
        {blockedForSale && (
          <p className="mb-3 rounded-lg bg-red-50 dark:bg-red-900/20 px-3 py-2 text-sm text-red-700 dark:text-red-300">
            No hay una caja abierta. Abre la caja diaria antes de registrar ventas.
          </p>
        )}
        {!lastQuoteText ? (
          <div className="space-y-3">
            {checkoutType === 'sale' && (
              <Select
                label="Método de pago"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              >
                {Object.entries(PAYMENT_LABELS).map(([value, label]) => (
                  <option key={value} value={value} disabled={value === 'credit' && !clientId}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
            <div className="rounded-lg bg-ferro-50 dark:bg-ferro-800/50 p-3 text-sm">
              <p className="font-medium text-ferro-700 dark:text-ferro-200">
                {cart.length} productos — Total {tenant?.currency} {total.toLocaleString()}
              </p>
              <p className="text-ferro-500">Cliente: {selectedClient?.name || 'Mostrador'}</p>
            </div>
          </div>
        ) : (
          <pre className="whitespace-pre-wrap rounded-lg bg-ferro-50 dark:bg-ferro-800/50 p-3 text-sm text-ferro-700 dark:text-ferro-200">
            {lastQuoteText}
          </pre>
        )}
      </Modal>
    </div>
  )
}
