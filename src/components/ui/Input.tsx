import type { InputHTMLAttributes, LabelHTMLAttributes, ReactNode } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export function Input({ label, id, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-ferro-500 dark:text-ferro-400">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`rounded-lg border border-ferro-200 dark:border-ferro-700 bg-white dark:bg-ferro-900 px-3 py-2 text-sm text-ferro-900 dark:text-ferro-100 placeholder:text-ferro-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent ${className}`}
        {...props}
      />
    </div>
  )
}

export function Select({
  label,
  id,
  className = '',
  children,
  ...props
}: {
  label?: string
  id?: string
  className?: string
  children: ReactNode
} & LabelHTMLAttributes<HTMLSelectElement> &
  React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-ferro-500 dark:text-ferro-400">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`rounded-lg border border-ferro-200 dark:border-ferro-700 bg-white dark:bg-ferro-900 px-3 py-2 text-sm text-ferro-900 dark:text-ferro-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  )
}
