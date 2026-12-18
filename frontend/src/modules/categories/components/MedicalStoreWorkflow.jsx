import { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { INITIAL_MEDICINES } from '@/mock-data/categories';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { ReusableTable } from '@/components/tables/ReusableTable';

export function MedicalStoreWorkflow({ onAudit }) {
  const [medicines, setMedicines] = useState(INITIAL_MEDICINES);
  const [blockedMsg, setBlockedMsg] = useState('');

  const handleAuthorisedReview = (medId) => {
    setMedicines((prev) =>
      prev.map((m) =>
        m.id === medId
          ? { ...m, rxVerified: true, authorisedReviewer: 'Authorised Staff Sign-off' }
          : m
      )
    );
    onAudit?.('Medical Store', `Authorised staff signed off prescription check for ${medId}.`);
  };

  const handleRestrictedDispense = (med) => {
    if (med.prescriptionRequired && !med.rxVerified) {
      setBlockedMsg(`Blocked: ${med.name} requires authorised prescription sign-off first.`);
      setTimeout(() => setBlockedMsg(''), 3000);
      return;
    }
    setBlockedMsg(`Dispense recorded for ${med.name} (Demo).`);
    onAudit?.('Medical Store', `Recorded verified dispense for ${med.name}.`);
    setTimeout(() => setBlockedMsg(''), 2500);
  };

  return (
    <div className="space-y-5">
      <ReusableCard
        title="Medical Store Safeguards"
        subtitle="Excludes clinical advice, diagnosis, and autonomous medicine substitution."
        actions={blockedMsg && <StatusBadge tone="warning">{blockedMsg}</StatusBadge>}
      >
        <p className="text-xs text-slate-600">
          Prescription-required items remain <strong>Blocked</strong> until an authorised pharmacist/staff sign-off is recorded.
        </p>
      </ReusableCard>

      <ReusableCard title="Medicine Batch, Expiry & Prescription Controls" padding="none">
        <div className="p-4">
          <ReusableTable
            data={medicines}
            columns={[
              {
                key: 'name',
                header: 'Medicine & Batch',
                render: (r) => (
                  <div>
                    <p className="font-semibold text-navy-900">{r.name}</p>
                    <p className="text-xs text-slate-500">Batch: {r.batchNo} • Ref: {r.purchaseRef}</p>
                  </div>
                ),
              },
              {
                key: 'expiryDate',
                header: 'Expiry',
                render: (r) => (
                  <StatusBadge tone={r.nearExpiry ? 'danger' : 'success'} dot>
                    {r.expiryDate} {r.nearExpiry ? '(Near Expiry)' : ''}
                  </StatusBadge>
                ),
              },
              { key: 'stock', header: 'Stock', align: 'right' },
              {
                key: 'rx',
                header: 'Prescription & Review',
                render: (r) => (
                  <div>
                    <StatusBadge tone={r.prescriptionRequired ? (r.rxVerified ? 'success' : 'danger') : 'neutral'}>
                      {r.prescriptionRequired
                        ? r.rxVerified
                          ? 'Rx Verified'
                          : 'Blocked (Rx Required)'
                        : 'OTC'}
                    </StatusBadge>
                    <p className="mt-0.5 text-[11px] text-slate-500">{r.authorisedReviewer}</p>
                  </div>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: (r) => (
                  <div className="inline-flex items-center gap-1.5">
                    {r.prescriptionRequired && !r.rxVerified && (
                      <ReusableButton
                        size="sm"
                        variant="secondary"
                        icon={ShieldCheck}
                        onClick={() => handleAuthorisedReview(r.id)}
                      >
                        Authorise Rx
                      </ReusableButton>
                    )}
                    <ReusableButton
                      size="sm"
                      variant={r.prescriptionRequired && !r.rxVerified ? 'danger' : 'accent'}
                      icon={r.prescriptionRequired && !r.rxVerified ? Lock : undefined}
                      onClick={() => handleRestrictedDispense(r)}
                    >
                      {r.prescriptionRequired && !r.rxVerified ? 'Blocked' : 'Dispense'}
                    </ReusableButton>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </ReusableCard>
    </div>
  );
}
