import { cn } from '@/utils/cn';

const TONE_CLASSES = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  primary: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  success: 'bg-success-50 text-success-800 border-success-200',
  warning: 'bg-warning-50 text-warning-800 border-warning-200',
  danger: 'bg-danger-50 text-danger-800 border-danger-200',
  info: 'bg-electric-50 text-electric-800 border-electric-200',
};

const DOT_CLASSES = {
  neutral: 'bg-slate-400',
  primary: 'bg-indigo-500',
  success: 'bg-success-600',
  warning: 'bg-warning-600',
  danger: 'bg-danger-600',
  info: 'bg-electric-500',
};

/**
 * Consistent status pill used across tables, cards, and headers.
 */
export function StatusBadge({
  children,
  tone = 'neutral',
  dot = false,
  className,
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        TONE_CLASSES[tone] || TONE_CLASSES.neutral,
        className
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn('h-1.5 w-1.5 rounded-full', DOT_CLASSES[tone] || DOT_CLASSES.neutral)}
        />
      )}
      {children}
    </span>
  );
}
