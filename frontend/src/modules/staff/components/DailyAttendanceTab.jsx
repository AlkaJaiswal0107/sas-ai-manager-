import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  Clock,
  Save,
} from 'lucide-react';
import { StatusBadge } from '@/components/common';
import {
  FilterDropdown,
  Modal,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { StaffAvatar } from './StaffAvatar';
import { cn } from '@/utils/cn';

const STATUS_OPTIONS = [
  {
    id: 'Present',
    label: 'Present',
    activeClass: 'border-success-600 bg-success-600 text-white shadow-sm',
    idleClass:
      'border-slate-200 bg-white text-slate-700 hover:border-success-300 hover:bg-success-50',
  },
  {
    id: 'Absent',
    label: 'Absent',
    activeClass: 'border-danger-600 bg-danger-600 text-white shadow-sm',
    idleClass:
      'border-slate-200 bg-white text-slate-700 hover:border-danger-300 hover:bg-danger-50',
  },
  {
    id: 'Late',
    label: 'Late',
    activeClass: 'border-warning-600 bg-warning-600 text-white shadow-sm',
    idleClass:
      'border-slate-200 bg-white text-slate-700 hover:border-warning-300 hover:bg-warning-50',
  },
  {
    id: 'Half Day',
    label: 'Half Day',
    activeClass: 'border-indigo-600 bg-indigo-600 text-white shadow-sm',
    idleClass:
      'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50',
  },
  {
    id: 'Leave',
    label: 'On Leave',
    activeClass: 'border-slate-700 bg-slate-700 text-white shadow-sm',
    idleClass:
      'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100',
  },
  {
    id: 'Weekly Off',
    label: 'Weekly Off',
    activeClass: 'border-slate-500 bg-slate-500 text-white shadow-sm',
    idleClass:
      'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-100',
  },
];

const STATUS_BADGE_TONE = {
  Present: 'success',
  Absent: 'danger',
  Late: 'warning',
  'Half Day': 'primary',
  Leave: 'neutral',
  'Weekly Off': 'neutral',
};

function defaultCheckInForShift(shift = '') {
  if (shift.toLowerCase().includes('evening')) return '01:00 PM';
  if (shift.toLowerCase().includes('full')) return '10:00 AM';
  return '09:00 AM';
}

/**
 * Primary Daily Attendance workspace designed for <1 minute team attendance marking.
 */
export function DailyAttendanceTab({
  staff = [],
  attendanceRecords = [],
  selectedDate,
  onDateChange,
  onSaveDailyAttendance,
}) {
  const [branchFilter, setBranchFilter] = useState('');
  const [shiftFilter, setShiftFilter] = useState('');
  const [search, setSearch] = useState('');
  const [draftMap, setDraftMap] = useState({});
  const [detailModal, setDetailModal] = useState(null);
  const [savedBanner, setSavedBanner] = useState(false);

  // Sync draft state from saved attendance records whenever date or records change
  useEffect(() => {
    const map = {};
    staff.forEach((member) => {
      const existing = attendanceRecords.find(
        (r) => r.date === selectedDate && r.staffId === member.id
      );
      if (existing) {
        map[member.id] = {
          status: existing.status,
          checkInTime:
            existing.checkInTime ||
            (existing.status === 'Present' ||
            existing.status === 'Late' ||
            existing.status === 'Half Day'
              ? defaultCheckInForShift(member.shift)
              : '—'),
          reason: existing.reason || '',
          lateMins: existing.lateMins || 0,
          halfDaySession: existing.halfDaySession || 'First Half',
          leaveType: existing.leaveType || 'Casual Leave',
          leaveApproved: existing.leaveApproved !== false,
        };
      }
    });
    setDraftMap(map);
    setSavedBanner(false);
  }, [selectedDate, attendanceRecords, staff]);

  const branches = useMemo(
    () => Array.from(new Set(staff.map((s) => s.branch).filter(Boolean))),
    [staff]
  );

  const shifts = useMemo(
    () =>
      Array.from(
        new Set(staff.map((s) => s.shift?.split(' ')[0]).filter(Boolean))
      ),
    [staff]
  );

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((s) => {
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q);
      const matchBranch = !branchFilter || s.branch === branchFilter;
      const matchShift =
        !shiftFilter ||
        s.shift?.toLowerCase().startsWith(shiftFilter.toLowerCase());
      return matchSearch && matchBranch && matchShift;
    });
  }, [staff, search, branchFilter, shiftFilter]);

  // Live attendance counts across all staff for the selected date
  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    let halfDay = 0;
    let onLeave = 0;
    let weeklyOff = 0;
    let unmarked = 0;

    staff.forEach((m) => {
      const st = draftMap[m.id]?.status;
      if (st === 'Present') present += 1;
      else if (st === 'Absent') absent += 1;
      else if (st === 'Late') late += 1;
      else if (st === 'Half Day') halfDay += 1;
      else if (st === 'Leave') onLeave += 1;
      else if (st === 'Weekly Off') weeklyOff += 1;
      else unmarked += 1;
    });

    return {
      total: staff.length,
      present,
      absent,
      late,
      halfDay,
      onLeave,
      weeklyOff,
      unmarked,
    };
  }, [staff, draftMap]);

  const setEmployeeStatus = (member, status, openDetailsIfNeeded = false) => {
    setSavedBanner(false);
    const current = draftMap[member.id] || {};
    const nextEntry = {
      status,
      checkInTime:
        status === 'Present' || status === 'Late' || status === 'Half Day'
          ? current.checkInTime && current.checkInTime !== '—'
            ? current.checkInTime
            : defaultCheckInForShift(member.shift)
          : '—',
      reason: current.reason || '',
      lateMins: status === 'Late' ? current.lateMins || 15 : 0,
      halfDaySession: current.halfDaySession || 'First Half',
      leaveType: current.leaveType || 'Casual Leave',
      leaveApproved: current.leaveApproved !== false,
    };

    setDraftMap((prev) => ({
      ...prev,
      [member.id]: nextEntry,
    }));

    if (openDetailsIfNeeded && status === 'Late') {
      setDetailModal({ member, ...nextEntry });
    }
  };

  const handleMarkAllPresent = () => {
    setSavedBanner(false);
    setDraftMap((prev) => {
      const next = { ...prev };
      filteredStaff.forEach((member) => {
        next[member.id] = {
          ...(next[member.id] || {}),
          status: 'Present',
          checkInTime: defaultCheckInForShift(member.shift),
          lateMins: 0,
        };
      });
      return next;
    });
  };

  const handleSaveDetailModal = (e) => {
    e.preventDefault();
    if (!detailModal) return;
    const { member, ...entry } = detailModal;
    setDraftMap((prev) => ({
      ...prev,
      [member.id]: entry,
    }));
    setDetailModal(null);
  };

  const handleSaveAll = () => {
    onSaveDailyAttendance(selectedDate, draftMap);
    setSavedBanner(true);
  };

  return (
    <div className="space-y-4">
      <ReusableCard
        title="Daily Attendance"
        subtitle="Mark who came to work today and check who is absent or on leave."
        actions={
          <ReusableButton
            size="md"
            variant="primary"
            icon={CheckCheck}
            onClick={handleMarkAllPresent}
          >
            Mark All Present
          </ReusableButton>
        }
      >
        {/* A. Attendance Summary Strip */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Total Staff', value: counts.total, tone: 'text-navy-950 bg-slate-50 border-slate-200' },
            { label: 'Present', value: counts.present, tone: 'text-success-800 bg-success-50 border-success-200' },
            { label: 'Absent', value: counts.absent, tone: 'text-danger-800 bg-danger-50 border-danger-200' },
            { label: 'Late', value: counts.late, tone: 'text-warning-800 bg-warning-50 border-warning-200' },
            { label: 'Half Day', value: counts.halfDay, tone: 'text-indigo-800 bg-indigo-50 border-indigo-200' },
            { label: 'On Leave', value: counts.onLeave, tone: 'text-slate-700 bg-slate-100 border-slate-200' },
          ].map((stat) => (
            <div
              key={stat.label}
              className={cn('rounded-xl border px-3 py-2.5', stat.tone)}
            >
              <p className="text-[11px] font-medium opacity-80">{stat.label}</p>
              <p className="mt-0.5 text-xl font-bold tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* B. Simple Attendance Controls */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Attendance Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Branch
            </label>
            <FilterDropdown
              value={branchFilter}
              onChange={setBranchFilter}
              placeholder="All Branches"
              options={branches.map((b) => ({ value: b, label: b }))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Shift
            </label>
            <FilterDropdown
              value={shiftFilter}
              onChange={setShiftFilter}
              placeholder="All Shifts"
              options={shifts.map((sh) => ({ value: sh, label: `${sh} Shift` }))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Search Staff
            </label>
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or role..."
              className="w-full"
            />
          </div>
        </div>
      </ReusableCard>

      {/* C & D. Staff Attendance List with 1-tap Status Buttons */}
      <ReusableCard padding="none">
        <div className="divide-y divide-slate-100">
          {filteredStaff.map((member) => {
            const entry = draftMap[member.id];
            const currentStatus = entry?.status || '';

            return (
              <div
                key={member.id}
                className="flex flex-col gap-3 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between hover:bg-lavender-50/50 transition-colors"
              >
                {/* Employee Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <StaffAvatar name={member.name} size="md" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-navy-950">
                        {member.name}
                      </p>
                      {currentStatus ? (
                        <StatusBadge
                          tone={STATUS_BADGE_TONE[currentStatus] || 'neutral'}
                          dot
                        >
                          {currentStatus === 'Leave' ? 'On Leave' : currentStatus}
                        </StatusBadge>
                      ) : (
                        <span className="rounded-full border border-dashed border-slate-300 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                          Not Marked
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {member.role} • {member.branch} • {member.shift}
                    </p>
                    {entry && (
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        {entry.checkInTime && entry.checkInTime !== '—' && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-slate-400" />
                            Check-in: <strong className="text-slate-700">{entry.checkInTime}</strong>
                          </span>
                        )}
                        {entry.reason && (
                          <span className="truncate max-w-[220px]">
                            Note: {entry.reason}
                          </span>
                        )}
                        {(currentStatus === 'Late' ||
                          currentStatus === 'Absent' ||
                          currentStatus === 'Half Day' ||
                          currentStatus === 'Leave') && (
                          <button
                            type="button"
                            onClick={() =>
                              setDetailModal({ member, ...entry })
                            }
                            className="font-medium text-indigo-600 hover:text-indigo-700 underline"
                          >
                            Edit details
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Touch-Friendly Quick Status Buttons */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {STATUS_OPTIONS.map((opt) => {
                    const isSelected = currentStatus === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setEmployeeStatus(member, opt.id, opt.id === 'Late')
                        }
                        className={cn(
                          'min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all',
                          isSelected ? opt.activeClass : opt.idleClass
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* E. Attendance Saving Footer */}
        <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-4 sm:px-5 space-y-3">
          {counts.unmarked > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-warning-200 bg-warning-50 px-3.5 py-2 text-xs text-warning-800">
              <AlertTriangle className="h-4 w-4 shrink-0 text-warning-600" />
              <span>
                <strong>{counts.unmarked}</strong> employee
                {counts.unmarked === 1 ? ' has' : 's have'} no attendance status marked yet for {selectedDate}.
              </span>
            </div>
          )}

          {savedBanner && (
            <div className="flex items-center gap-2 rounded-lg border border-success-200 bg-success-50 px-3.5 py-2 text-xs text-success-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-success-600" />
              <span>
                Attendance saved for <strong>{selectedDate}</strong> in frontend state.
              </span>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span>
                Present: <strong className="text-success-700">{counts.present + counts.late + counts.halfDay}</strong>
              </span>
              <span>
                Absent: <strong className="text-danger-700">{counts.absent}</strong>
              </span>
              <span>
                On Leave: <strong className="text-navy-900">{counts.onLeave}</strong>
              </span>
              <span>
                Not Marked: <strong className="text-warning-700">{counts.unmarked}</strong>
              </span>
            </div>

            <ReusableButton
              size="md"
              variant="primary"
              icon={Save}
              onClick={handleSaveAll}
            >
              Save Attendance
            </ReusableButton>
          </div>
        </div>
      </ReusableCard>

      {/* Optional Detail Dialog (only when extra info is needed) */}
      <Modal
        isOpen={Boolean(detailModal)}
        onClose={() => setDetailModal(null)}
        title={
          detailModal
            ? `${detailModal.status === 'Leave' ? 'On Leave' : detailModal.status} Details — ${detailModal.member.name}`
            : ''
        }
        subtitle="Add optional timing, reason, or leave details."
        size="sm"
        footer={
          <>
            <ReusableButton
              size="sm"
              variant="secondary"
              onClick={() => setDetailModal(null)}
            >
              Skip
            </ReusableButton>
            <ReusableButton type="submit" form="att-detail-form" size="sm">
              Save Details
            </ReusableButton>
          </>
        }
      >
        {detailModal && (
          <form
            id="att-detail-form"
            onSubmit={handleSaveDetailModal}
            className="space-y-3 text-sm"
          >
            {(detailModal.status === 'Late' ||
              detailModal.status === 'Half Day') && (
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Check-in Time
                </label>
                <input
                  type="text"
                  value={detailModal.checkInTime}
                  onChange={(e) =>
                    setDetailModal((p) => ({
                      ...p,
                      checkInTime: e.target.value,
                    }))
                  }
                  placeholder="e.g. 09:20 AM"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
                />
              </div>
            )}

            {detailModal.status === 'Late' && (
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Minutes Late
                </label>
                <input
                  type="number"
                  min={0}
                  value={detailModal.lateMins}
                  onChange={(e) =>
                    setDetailModal((p) => ({
                      ...p,
                      lateMins: Number(e.target.value || 0),
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
                />
              </div>
            )}

            {detailModal.status === 'Half Day' && (
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Half-Day Session
                </label>
                <select
                  value={detailModal.halfDaySession}
                  onChange={(e) =>
                    setDetailModal((p) => ({
                      ...p,
                      halfDaySession: e.target.value,
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
                >
                  <option value="First Half">First Half (Morning)</option>
                  <option value="Second Half">Second Half (Afternoon)</option>
                </select>
              </div>
            )}

            {detailModal.status === 'Leave' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Leave Type
                  </label>
                  <select
                    value={detailModal.leaveType}
                    onChange={(e) =>
                      setDetailModal((p) => ({
                        ...p,
                        leaveType: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
                  >
                    <option value="Casual Leave">Casual Leave</option>
                    <option value="Sick Leave">Sick Leave</option>
                    <option value="Emergency Leave">Emergency Leave</option>
                  </select>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={detailModal.leaveApproved}
                    onChange={(e) =>
                      setDetailModal((p) => ({
                        ...p,
                        leaveApproved: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded"
                  />
                  <span>Leave Approved by Manager</span>
                </label>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Reason / Note (Optional)
              </label>
              <input
                type="text"
                value={detailModal.reason}
                onChange={(e) =>
                  setDetailModal((p) => ({ ...p, reason: e.target.value }))
                }
                placeholder="Optional note..."
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
