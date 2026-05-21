import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  startIcon?: ReactNode
  endIcon?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, startIcon, endIcon, className, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-bold text-text-dim tracking-wide">
            {label}
          </label>
        )}
        <div className="relative">
          {startIcon && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-text-muted">
              {startIcon}
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              'w-full rounded-2xl border bg-surface px-3.5 py-2.5 text-sm text-text',
              'placeholder:text-text-muted',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent',
              error
                ? 'border-danger focus:ring-danger/40'
                : 'border-border hover:border-text-muted',
              startIcon && 'pr-10',
              endIcon && 'pl-10',
              className
            )}
            {...props}
          />
          {endIcon && (
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-text-muted">
              {endIcon}
            </div>
          )}
        </div>
        {error && (
          <p className="text-xs text-danger font-semibold">{error}</p>
        )}
        {hint && !error && (
          <p className="text-xs text-text-muted">{hint}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
