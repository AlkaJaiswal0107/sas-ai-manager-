import { cn } from '@/utils/cn';

/**
 * Standardized loading indicator for lazy routes and async states.
 */
export function LoadingState({
  label = 'Loading...',
  rows = 0,
  className,
}) {
  if (rows > 0) {
    return (
      <div className={cn('space-y-3', className)} aria-busy="true" aria-label={label}>
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-10 w-full animate-pulse rounded-lg bg-slate-200/70"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      aria-busy="true"
      className={cn(
        'flex flex-col items-center justify-center py-16 text-center',
        className
      )}
    >
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-navy-900 border-t-transparent" />
      <p className="mt-3 text-xs font-medium text-slate-500">{label}</p>
    </div>
  );
}
