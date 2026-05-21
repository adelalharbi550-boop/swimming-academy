import { type ReactNode, type HTMLAttributes, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/utils/cn'
import { useUIStore } from '@/store/uiStore'

// ══════════════════════════════════════════════
// CARD
// ══════════════════════════════════════════════
interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export function Card({ padding = 'md', className, children, ...props }: CardProps) {
  const paddings = { none: '', sm: 'p-3', md: 'p-4', lg: 'p-6' }
  return (
    <div
      className={cn(
        'bg-card rounded-3xl border border-border',
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

// ══════════════════════════════════════════════
// BADGE
// ══════════════════════════════════════════════
type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info'

interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
}

const badgeStyles: Record<BadgeVariant, string> = {
  default: 'bg-accent/10 text-accent border-accent/20',
  success: 'bg-success/10 text-success border-success/20',
  warning: 'bg-warn/10 text-warn border-warn/20',
  danger:  'bg-danger/10 text-danger border-danger/20',
  info:    'bg-text-muted/10 text-text-dim border-text-muted/20',
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full',
        'text-xs font-bold border whitespace-nowrap',
        badgeStyles[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

// ══════════════════════════════════════════════
// SPINNER
// ══════════════════════════════════════════════
interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' }
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-accent/20 border-t-accent',
        sizes[size],
        className
      )}
    />
  )
}

export function FullPageSpinner() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  )
}

// ══════════════════════════════════════════════
// MODAL
// ══════════════════════════════════════════════
interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  wide?: boolean
}

export function Modal({ open, onClose, title, children, wide }: ModalProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={cn(
          'bg-card rounded-4xl border border-border p-6 w-full',
          'max-h-[88vh] overflow-y-auto shadow-2xl',
          'animate-fade-up',
          wide ? 'max-w-3xl' : 'max-w-md'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-border">
            <h3 className="text-lg font-black text-text">{title}</h3>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-surface border border-border text-text-dim hover:text-text transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body
  )
}

// ══════════════════════════════════════════════
// TOAST CONTAINER
// ══════════════════════════════════════════════
const toastStyles = {
  success: 'bg-success/10 border-success/30 text-success',
  error:   'bg-danger/10  border-danger/30  text-danger',
  warning: 'bg-warn/10    border-warn/30    text-warn',
  info:    'bg-accent/10  border-accent/30  text-accent',
}

const toastIcons = {
  success: '✅',
  error:   '❌',
  warning: '⚠️',
  info:    'ℹ️',
}

export function ToastContainer() {
  const { toasts, removeToast } = useUIStore()

  if (!toasts.length) return null

  return createPortal(
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 min-w-[260px] max-w-[90vw]">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'flex items-center gap-3 px-4 py-3 rounded-2xl border',
            'text-sm font-semibold shadow-lg backdrop-blur-sm',
            'animate-slide-down cursor-pointer',
            toastStyles[toast.type]
          )}
          onClick={() => removeToast(toast.id)}
        >
          <span>{toastIcons[toast.type]}</span>
          <span>{toast.message}</span>
        </div>
      ))}
    </div>,
    document.body
  )
}

// ══════════════════════════════════════════════
// EMPTY STATE
// ══════════════════════════════════════════════
interface EmptyStateProps {
  icon?: string
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon = '📭', title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
      <div className="text-5xl opacity-70">{icon}</div>
      <p className="text-text font-bold text-base">{title}</p>
      {description && <p className="text-text-muted text-sm max-w-xs">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

// ══════════════════════════════════════════════
// STAT CARD
// ══════════════════════════════════════════════
interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  color?: string
  icon?: string
}

export function StatCard({ label, value, sub, color = '#0ea5e9', icon }: StatCardProps) {
  return (
    <div
      className="bg-card rounded-3xl border border-border p-5 flex-1 min-w-[160px] relative overflow-hidden"
      style={{ borderColor: `${color}22` }}
    >
      <div
        className="absolute -top-6 -left-6 w-20 h-20 rounded-full opacity-10"
        style={{ background: color }}
      />
      {icon && <div className="text-2xl mb-2">{icon}</div>}
      <p className="text-3xl font-black text-text mb-1" style={{ color }}>{value}</p>
      <p className="text-xs font-bold text-text-dim">{label}</p>
      {sub && <p className="text-xs text-text-muted mt-0.5">{sub}</p>}
    </div>
  )
}
