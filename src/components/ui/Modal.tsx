import type { ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
}

const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }

export function Modal({ open, onClose, title, children, footer, size = 'md' }: ModalProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative w-full ${sizes[size]} max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-ferro-900 border border-ferro-200 dark:border-ferro-800 shadow-xl`}
      >
        <div className="flex items-center justify-between border-b border-ferro-200 dark:border-ferro-800 px-5 py-4">
          <h3 className="text-base font-semibold text-ferro-900 dark:text-ferro-100">{title}</h3>
          <button
            onClick={onClose}
            className="text-ferro-400 hover:text-ferro-700 dark:hover:text-ferro-200"
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2 border-t border-ferro-200 dark:border-ferro-800 px-5 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
