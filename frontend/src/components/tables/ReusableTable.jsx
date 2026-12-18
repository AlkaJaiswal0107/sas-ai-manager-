import { cn } from '@/utils/cn';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingState } from '@/components/common/LoadingState';

/**
 * Reusable enterprise data table with clean borders, alignment, and empty/loading states.
 * @param {{
 *   columns: Array<{ key: string, header: string, align?: 'left'|'right'|'center', render?: (row: any) => any, className?: string }>,
 *   data: Array<any>,
 *   rowKey?: string | ((row: any, index: number) => string),
 *   loading?: boolean,
 *   emptyTitle?: string,
 *   emptyDescription?: string,
 *   onRowClick?: (row: any) => void,
 *   className?: string,
 * }} props
 */
export function ReusableTable({
  columns = [],
  data = [],
  rowKey = 'id',
  loading = false,
  emptyTitle = 'No data available',
  emptyDescription = 'Records will appear here once added.',
  onRowClick,
  className,
}) {
  if (loading) {
    return <LoadingState rows={4} className={className} />;
  }

  if (!data.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        className={className}
      />
    );
  }

  const getKey = (row, idx) =>
    typeof rowKey === 'function' ? rowKey(row, idx) : row?.[rowKey] ?? idx;

  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card',
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap',
                    alignClass[col.align || 'left'],
                    col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {data.map((row, idx) => (
              <tr
                key={getKey(row, idx)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'transition-colors',
                  onRowClick
                    ? 'cursor-pointer hover:bg-slate-50/80'
                    : 'hover:bg-slate-50/50'
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-4 py-3 text-slate-700 whitespace-nowrap',
                      alignClass[col.align || 'left'],
                      col.className
                    )}
                  >
                    {col.render ? col.render(row) : row?.[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
