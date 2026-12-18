import { cn } from '@/utils/cn';

/**
 * Displays a professional accounting label with a short, plain-English
 * explanation directly underneath in muted secondary text.
 */
export function TermLabel({
  label,
  explanation,
  align = 'left',
  size = 'sm',
  className,
}) {
  return (
    <div
      className={cn(
        'whitespace-normal',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className
      )}
    >
      <span
        className={cn(
          'block font-semibold text-navy-900',
          size === 'xs' && 'text-xs',
          size === 'sm' && 'text-xs sm:text-[13px]',
          size === 'md' && 'text-sm'
        )}
      >
        {label}
      </span>
      {explanation && (
        <span className="mt-0.5 block text-[11px] font-normal normal-case tracking-normal leading-snug text-slate-500">
          {explanation}
        </span>
      )}
    </div>
  );
}
