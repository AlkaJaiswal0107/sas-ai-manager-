import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * Clean native-select dropdown styled for filter bars and header controls.
 */
export function FilterDropdown({
  label,
  value,
  onChange,
  options = [],
  placeholder,
  icon: Icon,
  className,
  labelClassName,
  selectClassName,
  disabled = false,
}) {
  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      {label && (
        <span className={cn('text-xs font-medium text-slate-500 whitespace-nowrap', labelClassName)}>
          {label}
        </span>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        )}
        <select
          aria-label={label}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          className={cn(
            'h-9 appearance-none rounded-lg border border-slate-300 bg-white pr-8 text-sm font-medium text-slate-700',
            'focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20',
            'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400',
            Icon ? 'pl-8' : 'pl-3',
            selectClassName
          )}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}
