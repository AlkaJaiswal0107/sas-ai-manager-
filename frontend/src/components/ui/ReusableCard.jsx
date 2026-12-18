import { cn } from '@/utils/cn';

/**
 * Clean enterprise card container with optional header, actions, and footer.
 */
export function ReusableCard({
  title,
  subtitle,
  actions,
  footer,
  padding = 'md',
  hoverable = false,
  className,
  bodyClassName,
  children,
}) {
  const paddingClasses = {
    none: '',
    sm: 'p-3.5',
    md: 'p-5',
    lg: 'p-6',
  };

  return (
    <section
      className={cn(
        'rounded-xl border border-slate-200 bg-white shadow-card',
        hoverable && 'transition-shadow hover:shadow-card-hover',
        className
      )}
    >
      {(title || subtitle || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            {title && (
              <h3 className="text-sm font-semibold text-navy-900">{title}</h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}

      <div className={cn(paddingClasses[padding] ?? paddingClasses.md, bodyClassName)}>
        {children}
      </div>

      {footer && (
        <footer className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-500 rounded-b-xl">
          {footer}
        </footer>
      )}
    </section>
  );
}
