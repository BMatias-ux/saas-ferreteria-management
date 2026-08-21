import type { HTMLAttributes } from 'react'

export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-xl border border-ferro-200 dark:border-ferro-800 bg-white dark:bg-ferro-900 shadow-sm ${className}`}
      {...props}
    />
  )
}
