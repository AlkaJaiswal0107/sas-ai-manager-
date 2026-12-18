import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

/**
 * Displays hierarchical navigation path.
 * @param {{ items: Array<{ label: string, to?: string }>, className?: string }} props
 */
export function Breadcrumbs({ items = [], className }) {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center text-xs', className)}>
      <ol className="flex flex-wrap items-center gap-1.5 text-slate-500">
        <li className="flex items-center">
          <Link
            to="/dashboard"
            className="inline-flex items-center text-slate-400 hover:text-navy-800 transition-colors"
            aria-label="Home"
          >
            <Home className="h-3.5 w-3.5" />
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className="hover:text-navy-800 transition-colors font-medium"
                >
                  {item.label}
                </Link>
              ) : (
                <span className={cn(isLast && 'font-semibold text-navy-900')}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
