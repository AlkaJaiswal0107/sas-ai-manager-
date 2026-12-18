import { cn } from '@/utils/cn';

const VARIANT_CLASSES = {
  primary:
    'bg-navy-900 text-white hover:bg-navy-800 focus-visible:ring-indigo-500 border border-transparent shadow-sm',
  accent:
    'bg-indigo-500 text-white hover:bg-indigo-600 focus-visible:ring-indigo-500 border border-transparent shadow-sm',
  secondary:
    'bg-white text-navy-900 hover:bg-lavender-50 focus-visible:ring-indigo-500 border border-navy-200 shadow-sm',
  ghost:
    'bg-transparent text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:ring-indigo-500 border border-transparent',
  danger:
    'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500 border border-transparent shadow-sm',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-md',
  md: 'h-9 px-3.5 text-sm gap-2 rounded-lg',
  lg: 'h-10 px-4 text-sm gap-2 rounded-lg',
};

/**
 * Standardized button component for all modules.
 */
export function ReusableButton({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  className,
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {!loading && Icon && iconPosition === 'left' && (
        <Icon className="h-4 w-4 shrink-0" />
      )}
      {children}
      {!loading && Icon && iconPosition === 'right' && (
        <Icon className="h-4 w-4 shrink-0" />
      )}
    </button>
  );
}
