import { cn } from '@/utils/cn';

const TONE_CLASSES = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  primary: 'bg-navy-50 text-navy-800 border-navy-200',
  success: 'bg-teal-50 text-teal-800 border-teal-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-rose-50 text-rose-800 border-rose-200',
  info: 'bg-sky-50 text-sky-800 border-sky-200',
};

const DOT_CLASSES = {
  neutral: 'bg-slate-400',
  primary: 'bg-navy-700',
  success: 'bg-teal-600',
  warning: 'bg-amber-500',
  danger: 'bg-rose-600',
  info: 'bg-sky-600',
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
