import { Layers } from 'lucide-react';
import { PageHeader } from './PageHeader';
import { StatusBadge } from './StatusBadge';
import { ReusableCard } from '@/components/ui/ReusableCard';

/**
 * Phase 1 route placeholder verifying navigation, layout, and developer ownership.
 */
export function ModulePlaceholder({
  title,
  subtitle,
  rfqRefs,
  owner,
  wireframePage,
  plannedFeatures = [],
}) {
  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        subtitle={subtitle}
        badge={
          <StatusBadge tone="info" dot>
            Phase 1 Route Ready
          </StatusBadge>
        }
      />

      <ReusableCard
        title="Module Architecture Contract"
        subtitle={
          wireframePage
            ? `Wireframe Reference: ${wireframePage}`
            : 'Aligned with AI Shop Manager Web UI Wireframe'
        }
        actions={
          owner && (
            <StatusBadge tone={owner === 'Developer 1' ? 'primary' : 'success'}>
              Owner: {owner}
            </StatusBadge>
          )
        }
        footer={
          rfqRefs
            ? `RFQ Scope: ${rfqRefs} • Uses shared MainLayout and design system components.`
            : 'Uses shared MainLayout and design system components.'
        }
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
            <Layers className="h-5 w-5" />
          </div>
          <div className="space-y-2 text-sm text-slate-600">
            <p>
              This route is wired into centralized routing and lazy-loaded inside{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-navy-900">
                MainLayout
              </code>
              . Business logic and mock-data workflows will be implemented in the next phase.
            </p>
            {plannedFeatures.length > 0 && (
              <ul className="grid gap-1.5 pt-1 sm:grid-cols-2">
                {plannedFeatures.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-xs text-slate-600"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-600 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </ReusableCard>
    </div>
  );
}
