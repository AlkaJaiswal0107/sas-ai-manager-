import { useState } from 'react';
import { Bell, CheckCircle2, Plus, XCircle } from 'lucide-react';
import {
  INITIAL_SALON_APPOINTMENTS,
  INITIAL_SALON_SERVICES,
} from '@/mock-data/categories';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';

export function SalonWorkflow({ onAudit }) {
  const [appointments, setAppointments] = useState(INITIAL_SALON_APPOINTMENTS);
  const [reminderMsg, setReminderMsg] = useState('');
  const [form, setForm] = useState({
    customer: '',
    serviceId: INITIAL_SALON_SERVICES[0].id,
    staff: 'Meera Kapoor',
    slot: 'Today, 5:30 PM',
  });

  const handleBook = (e) => {
    e.preventDefault();
    if (!form.customer.trim()) return;
    const srv = INITIAL_SALON_SERVICES.find((s) => s.id === form.serviceId);
    if (!srv) return;
    const newApt = {
      id: `APT-0${appointments.length + 1}`,
      customer: form.customer.trim(),
      serviceId: srv.id,
      serviceName: srv.name,
      price: srv.price,
      commissionPct: srv.commissionPct,
      staff: form.staff,
      slot: form.slot,
      status: 'Scheduled',
      commissionReviewed: false,
    };
    setAppointments((prev) => [newApt, ...prev]);
    setForm((p) => ({ ...p, customer: '' }));
    onAudit?.('Salon', `Booked ${srv.name} for ${newApt.customer} (${newApt.staff}).`);
  };

  const updateApt = (id, patch, auditMsg) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    if (auditMsg) onAudit?.('Salon', auditMsg);
  };

  // Commission calculated ONLY for Completed services
  const totalCommission = appointments
    .filter((a) => a.status === 'Completed')
    .reduce((s, a) => s + Math.round((a.price * a.commissionPct) / 100), 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <ReusableCard padding="md"><p className="text-xs text-slate-500">Total Appointments</p><p className="mt-1 text-2xl font-bold text-navy-950">{appointments.length}</p></ReusableCard>
        <ReusableCard padding="md"><p className="text-xs text-slate-500">Completed Services</p><p className="mt-1 text-2xl font-bold text-teal-700">{appointments.filter((a) => a.status === 'Completed').length}</p></ReusableCard>
        <ReusableCard padding="md"><p className="text-xs text-slate-500">Calculated Commission (Completed Only)</p><p className="mt-1 text-2xl font-bold text-navy-950">{formatINR(totalCommission)}</p></ReusableCard>
      </div>

      <ReusableCard title="Book Salon Appointment" subtitle="Commission calculates only when marked Completed (not Scheduled or Cancelled).">
        <form onSubmit={handleBook} className="grid gap-3 sm:grid-cols-4 text-sm">
          <input required value={form.customer} onChange={(e) => setForm((p) => ({ ...p, customer: e.target.value }))} placeholder="Customer Name *" className="h-9 rounded-lg border border-slate-300 px-3" />
          <select value={form.serviceId} onChange={(e) => setForm((p) => ({ ...p, serviceId: e.target.value }))} className="h-9 rounded-lg border border-slate-300 px-3">
            {INITIAL_SALON_SERVICES.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({formatINR(s.price)})</option>
            ))}
          </select>
          <select value={form.staff} onChange={(e) => setForm((p) => ({ ...p, staff: e.target.value }))} className="h-9 rounded-lg border border-slate-300 px-3">
            <option value="Meera Kapoor">Meera Kapoor</option>
            <option value="Pooja Verma">Pooja Verma</option>
          </select>
          <ReusableButton type="submit" variant="primary" icon={Plus}>Book Slot</ReusableButton>
        </form>
      </ReusableCard>

      <ReusableCard
        title="Appointments & Staff Commission Review"
        padding="none"
        actions={reminderMsg && <StatusBadge tone="info">{reminderMsg}</StatusBadge>}
      >
        <div className="p-4">
          <ReusableTable
            data={appointments}
            columns={[
              {
                key: 'customer',
                header: 'Customer & Slot',
                render: (r) => (
                  <div>
                    <p className="font-semibold text-navy-900">{r.customer}</p>
                    <p className="text-xs text-slate-500">{r.slot}</p>
                  </div>
                ),
              },
              { key: 'serviceName', header: 'Service', render: (r) => `${r.serviceName} (${formatINR(r.price)})` },
              { key: 'staff', header: 'Staff' },
              {
                key: 'status',
                header: 'Status',
                render: (r) => (
                  <StatusBadge
                    tone={r.status === 'Completed' ? 'success' : r.status === 'Cancelled' ? 'danger' : 'info'}
                    dot
                  >
                    {r.status}
                  </StatusBadge>
                ),
              },
              {
                key: 'commission',
                header: 'Commission',
                align: 'right',
                render: (r) => {
                  const amt = r.status === 'Completed' ? Math.round((r.price * r.commissionPct) / 100) : 0;
                  return (
                    <span className={amt > 0 ? 'font-bold text-teal-700' : 'text-xs text-slate-400'}>
                      {formatINR(amt)}
                    </span>
                  );
                },
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: (r) => (
                  <div className="inline-flex items-center gap-1">
                    {r.status === 'Scheduled' && (
                      <>
                        <ReusableButton
                          size="sm"
                          variant="ghost"
                          icon={Bell}
                          onClick={() => {
                            setReminderMsg(`Reminder previewed for ${r.customer}`);
                            setTimeout(() => setReminderMsg(''), 2000);
                          }}
                        >
                          Remind
                        </ReusableButton>
                        <ReusableButton
                          size="sm"
                          variant="accent"
                          icon={CheckCircle2}
                          onClick={() =>
                            updateApt(
                              r.id,
                              { status: 'Completed' },
                              `Completed ${r.serviceName} for ${r.customer}; commission unlocked.`
                            )
                          }
                        >
                          Complete
                        </ReusableButton>
                        <ReusableButton
                          size="sm"
                          variant="danger"
                          icon={XCircle}
                          onClick={() =>
                            updateApt(
                              r.id,
                              { status: 'Cancelled' },
                              `Cancelled ${r.id}; zero commission generated.`
                            )
                          }
                        >
                          Cancel
                        </ReusableButton>
                      </>
                    )}
                    {r.status === 'Completed' && !r.commissionReviewed && (
                      <ReusableButton
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          updateApt(r.id, { commissionReviewed: true }, `Manager reviewed commission for ${r.id}.`)
                        }
                      >
                        Approve Comm.
                      </ReusableButton>
                    )}
                    {r.commissionReviewed && <StatusBadge tone="success">Reviewed</StatusBadge>}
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
