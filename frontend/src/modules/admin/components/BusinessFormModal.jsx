import { useEffect, useState } from 'react';
import { Modal, ReusableButton } from '@/components/ui';
import { SHOP_CATEGORIES } from '@/mock-data/adminMockData';

const EMPTY_FORM = {
  businessName: '',
  ownerName: '',
  phone: '',
  email: '',
  category: 'General retail',
  address: '',
  city: '',
  state: 'Haryana',
  pincode: '',
  plan: 'Free',
  branchesCount: 1,
};

function validateBusinessForm(values) {
  const errors = {};
  if (!values.businessName.trim()) {
    errors.businessName = 'Business name is required.';
  }
  if (!values.ownerName.trim()) {
    errors.ownerName = 'Owner name is required.';
  }
  const digits = values.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 12) {
    errors.phone = 'Enter a valid 10-digit Indian phone number.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.address.trim()) {
    errors.address = 'Business address is required.';
  }
  if (!values.city.trim()) {
    errors.city = 'City is required.';
  }
  if (!values.state.trim()) {
    errors.state = 'State is required.';
  }
  if (!/^\d{6}$/.test(values.pincode.trim())) {
    errors.pincode = 'Enter a valid 6-digit pincode.';
  }
  const branches = Number(values.branchesCount);
  if (!Number.isInteger(branches) || branches < 1 || branches > 50) {
    errors.branchesCount = 'Branches must be between 1 and 50.';
  }
  return errors;
}

/**
 * Reusable Add / Edit Business form modal with frontend validation.
 */
export function BusinessFormModal({ isOpen, onClose, initialData, onSave }) {
  const isEdit = Boolean(initialData);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm(
        initialData
          ? {
              businessName: initialData.businessName || '',
              ownerName: initialData.ownerName || '',
              phone: initialData.phone || '',
              email: initialData.email || '',
              category: initialData.category || 'General retail',
              address: initialData.address || '',
              city: initialData.city || '',
              state: initialData.state || 'Haryana',
              pincode: initialData.pincode || '',
              plan: initialData.plan || 'Free',
              branchesCount: initialData.branchesCount || 1,
            }
          : EMPTY_FORM
      );
      setErrors({});
    }
  }, [isOpen, initialData]);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateBusinessForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onSave({
      ...form,
      branchesCount: Number(form.branchesCount),
    });
  };

  const inputClass = (field) =>
    `mt-1 h-9 w-full rounded-lg border px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 ${
      errors[field]
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
        : 'border-slate-300 focus:border-teal-600 focus:ring-teal-500/20'
    }`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Business — ${initialData.businessName}` : 'Add New Business'}
      subtitle="Configure tenant details, shop category, branches, and initial subscription plan."
      size="lg"
      footer={
        <>
          <ReusableButton variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </ReusableButton>
          <ReusableButton type="submit" form="business-form" size="sm">
            {isEdit ? 'Save Changes' : 'Create Business'}
          </ReusableButton>
        </>
      }
    >
      <form id="business-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-700">
            Business Name *
          </label>
          <input
            type="text"
            value={form.businessName}
            onChange={handleChange('businessName')}
            placeholder="e.g. Sharma General Store"
            className={inputClass('businessName')}
          />
          {errors.businessName && (
            <p className="mt-1 text-xs text-rose-600">{errors.businessName}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Owner Name *
          </label>
          <input
            type="text"
            value={form.ownerName}
            onChange={handleChange('ownerName')}
            placeholder="e.g. Rajesh Sharma"
            className={inputClass('ownerName')}
          />
          {errors.ownerName && (
            <p className="mt-1 text-xs text-rose-600">{errors.ownerName}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Phone Number *
          </label>
          <input
            type="text"
            value={form.phone}
            onChange={handleChange('phone')}
            placeholder="+91 98120 44101"
            className={inputClass('phone')}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Email *
          </label>
          <input
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            placeholder="owner@shop.in"
            className={inputClass('email')}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Business Category *
          </label>
          <select
            value={form.category}
            onChange={handleChange('category')}
            className={inputClass('category')}
          >
            {SHOP_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Selected Plan *
          </label>
          <select
            value={form.plan}
            onChange={handleChange('plan')}
            className={inputClass('plan')}
          >
            <option value="Free">Free</option>
            <option value="Paid">Paid</option>
            <option value="Pro">Pro</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-700">
            Business Address *
          </label>
          <input
            type="text"
            value={form.address}
            onChange={handleChange('address')}
            placeholder="Shop No, Market / Street"
            className={inputClass('address')}
          />
          {errors.address && (
            <p className="mt-1 text-xs text-rose-600">{errors.address}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            City *
          </label>
          <input
            type="text"
            value={form.city}
            onChange={handleChange('city')}
            placeholder="Ambala"
            className={inputClass('city')}
          />
          {errors.city && (
            <p className="mt-1 text-xs text-rose-600">{errors.city}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            State *
          </label>
          <input
            type="text"
            value={form.state}
            onChange={handleChange('state')}
            placeholder="Haryana"
            className={inputClass('state')}
          />
          {errors.state && (
            <p className="mt-1 text-xs text-rose-600">{errors.state}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Pincode *
          </label>
          <input
            type="text"
            value={form.pincode}
            onChange={handleChange('pincode')}
            placeholder="133001"
            maxLength={6}
            className={inputClass('pincode')}
          />
          {errors.pincode && (
            <p className="mt-1 text-xs text-rose-600">{errors.pincode}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Number of Branches *
          </label>
          <input
            type="number"
            min={1}
            max={50}
            value={form.branchesCount}
            onChange={handleChange('branchesCount')}
            className={inputClass('branchesCount')}
          />
          {errors.branchesCount && (
            <p className="mt-1 text-xs text-rose-600">{errors.branchesCount}</p>
          )}
        </div>
      </form>
    </Modal>
  );
}
