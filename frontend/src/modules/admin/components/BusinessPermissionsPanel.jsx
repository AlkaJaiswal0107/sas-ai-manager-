import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSION_MODULES,
} from '@/mock-data/adminMockData';
import { StatusBadge } from '@/components/common';
import { ReusableButton } from '@/components/ui';

const ROLES = ['Owner', 'Manager', 'Cashier', 'Staff', 'Family'];

/**
 * Visual role-based permission matrix (View, Create, Edit, Delete, Export, Discounts, Returns, Payroll).
 * Reusable across Business Details and Tenant Onboarding Step 6.
 */
export function BusinessPermissionsPanel({
  permissions = DEFAULT_ROLE_PERMISSIONS,
  onChange,
  compact = false,
}) {
  const [localPerms, setLocalPerms] = useState(permissions);
  const [savedNotice, setSavedNotice] = useState(false);

  const activePerms = onChange ? permissions : localPerms;

  const togglePermission = (role, perm) => {
    if (role === 'Owner') return; // Owner retains full control
    const updated = {
      ...activePerms,
      [role]: {
        ...activePerms[role],
        [perm]: !activePerms[role]?.[perm],
      },
    };
    if (onChange) {
      onChange(updated);
    } else {
      setLocalPerms(updated);
    }
    setSavedNotice(false);
  };

  const handleSavePreview = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          <p className="text-xs font-medium text-slate-600">
            Configure branch & module permissions by role. Owner access is locked to full control.
          </p>
        </div>
        {!compact && (
          <div className="flex items-center gap-2">
            {savedNotice && (
              <StatusBadge tone="success">Permissions updated</StatusBadge>
            )}
            <ReusableButton size="sm" variant="secondary" onClick={handleSavePreview}>
              Save Permission Matrix
            </ReusableButton>
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3.5 py-2.5 text-left font-semibold uppercase tracking-wider text-slate-500">
                Role
              </th>
              {PERMISSION_MODULES.map((perm) => (
                <th
                  key={perm}
                  className="px-2.5 py-2.5 text-center font-semibold uppercase tracking-wider text-slate-500"
                >
                  {perm}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ROLES.map((role) => (
              <tr key={role} className="hover:bg-slate-50/60">
                <td className="px-3.5 py-2.5 font-semibold text-navy-900 whitespace-nowrap">
                  {role}
                  {role === 'Family' && (
                    <span className="ml-1.5 text-[10px] font-normal text-slate-400">
                      (Restricted)
                    </span>
                  )}
                </td>
                {PERMISSION_MODULES.map((perm) => {
                  const checked = Boolean(activePerms[role]?.[perm]);
                  return (
                    <td key={perm} className="px-2.5 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={role === 'Owner'}
                        onChange={() => togglePermission(role, perm)}
                        aria-label={`${role} ${perm}`}
                        className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
