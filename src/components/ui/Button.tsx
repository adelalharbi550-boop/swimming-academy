import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'success'
export type ButtonSize    = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  fullWidth?: boolean
}

const variants: Record<ButtonVariant, string> = {
  primary:   'bg-accent-gradient text-white shadow-lg shadow-accent/20 hover:opacity-90',
  secondary: 'bg-surface border border-border text-text-dim hover:border-accent hover:text-text',
  danger:    'bg-danger/10 border border-danger/30 text-danger hover:bg-danger/20',
  ghost:     'bg-transparent text-text-dim hover:bg-white/5',
  success:   'bg-success-gradient text-white shadow-lg shadow-success/20 hover:opacity-90',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8  px-3  text-xs  rounded-xl  gap-1.5',
  md: 'h-10 px-4  text-sm  rounded-2xl gap-2',
  lg: 'h-12 px-6  text-base rounded-2xl gap-2.5',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      disabled,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center font-bold',
          'transition-all duration-150 active:scale-[0.98]',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
          variants[variant],
          sizes[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : null}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
