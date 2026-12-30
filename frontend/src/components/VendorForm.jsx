import { useEffect, useState } from 'react'
import { BILLING_CYCLES, RENEWAL_STATUSES } from '../lib/constants.js'
import { getErrorMessage } from '../lib/errors.js'
import { IconClose } from './Icons.jsx'

function getInitialValues(vendor) {
  return {
    vendor_name: vendor?.vendor_name ?? '',
    subscription_name: vendor?.subscription_name ?? '',
    annual_cost: vendor?.annual_cost ?? '',
    billing_cycle: vendor?.billing_cycle ?? 'Annual',
    renewal_date: vendor?.renewal_date ?? '',
    renewal_status: vendor?.renewal_status ?? 'Active',
    notes: vendor?.notes ?? '',
  }
}

function VendorForm({ vendor, onClose, onSave }) {
  const [form, setForm] = useState(() => getInitialValues(vendor))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !saving) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, saving])

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const annualCost = Number(form.annual_cost)
    if (!Number.isFinite(annualCost) || annualCost < 0) {
      setError('Annual cost must be a valid, non-negative number.')
      return
    }

    const payload = {
      vendor_name: form.vendor_name.trim(),
      subscription_name: form.subscription_name.trim(),
      annual_cost: annualCost,
      billing_cycle: form.billing_cycle,
      renewal_date: form.renewal_date,
      renewal_status: form.renewal_status,
      notes: form.notes.trim() || null,
    }

    if (!payload.vendor_name || !payload.subscription_name || !payload.renewal_date) {
      setError('Complete all required fields before saving.')
      return
    }

    setSaving(true)
    try {
      await onSave(payload)
      onClose()
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Unable to save this vendor.'))
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'block w-full rounded-lg border border-subtle bg-surface-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary transition focus:border-mint-500 focus:outline-none focus:ring-4 focus:ring-mint-500/15'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink-primary/20 p-4 backdrop-blur-[1px] animate-fade-in"
      onMouseDown={(event) => event.target === event.currentTarget && !saving && onClose()}
    >
      <section
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-subtle bg-surface-white shadow-modal animate-scale-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vendor-form-title"
      >
        <div className="flex items-center justify-between gap-4 border-b border-subtle px-6 py-4">
          <h2 id="vendor-form-title" className="text-lg font-bold tracking-tight text-ink-primary">
            {vendor ? 'Edit vendor' : 'Add vendor'}
          </h2>
          <button
            type="button"
            aria-label="Close form"
            onClick={onClose}
            disabled={saving}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-base hover:text-ink-primary disabled:opacity-50"
          >
            <IconClose className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="vf-vendor-name" className="mb-1.5 block text-[13px] font-medium text-ink-primary">
                Vendor name <span className="text-red-400">*</span>
              </label>
              <input
                id="vf-vendor-name"
                name="vendor_name"
                value={form.vendor_name}
                onChange={updateField}
                required
                autoFocus
                placeholder="e.g. Figma"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="vf-subscription-name" className="mb-1.5 block text-[13px] font-medium text-ink-primary">
                Plan name <span className="text-red-400">*</span>
              </label>
              <input
                id="vf-subscription-name"
                name="subscription_name"
                value={form.subscription_name}
                onChange={updateField}
                required
                placeholder="e.g. Organization"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="vf-annual-cost" className="mb-1.5 block text-[13px] font-medium text-ink-primary">
                Annual cost (₹) <span className="text-red-400">*</span>
              </label>
              <input
                id="vf-annual-cost"
                name="annual_cost"
                type="number"
                min="0"
                step="0.01"
                value={form.annual_cost}
                onChange={updateField}
                required
                placeholder="0"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="vf-billing-cycle" className="mb-1.5 block text-[13px] font-medium text-ink-primary">
                Billing cycle
              </label>
              <select
                id="vf-billing-cycle"
                name="billing_cycle"
                value={form.billing_cycle}
                onChange={updateField}
                className={inputClass}
              >
                {BILLING_CYCLES.map((cycle) => (
                  <option key={cycle} value={cycle}>
                    {cycle}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="vf-renewal-date" className="mb-1.5 block text-[13px] font-medium text-ink-primary">
                Renewal date <span className="text-red-400">*</span>
              </label>
              <input
                id="vf-renewal-date"
                name="renewal_date"
                type="date"
                value={form.renewal_date}
                onChange={updateField}
                required
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="vf-renewal-status" className="mb-1.5 block text-[13px] font-medium text-ink-primary">
                Status
              </label>
              <select
                id="vf-renewal-status"
                name="renewal_status"
                value={form.renewal_status}
                onChange={updateField}
                className={inputClass}
              >
                {RENEWAL_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="vf-notes" className="mb-1.5 block text-[13px] font-medium text-ink-primary">
                Notes <span className="ml-1 font-normal text-ink-secondary">Optional</span>
              </label>
              <textarea
                id="vf-notes"
                name="notes"
                value={form.notes}
                onChange={updateField}
                rows="3"
                placeholder="Optional context for this renewal…"
                className={`${inputClass} resize-y`}
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800" role="alert">
              {error}
            </p>
          )}

          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-subtle pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-subtle bg-surface-white px-4 py-2 text-xs font-semibold text-ink-primary transition hover:bg-base hover:text-ink-primary disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent-mint px-5 py-2 text-xs font-semibold text-ink-primary shadow-sm transition hover:bg-mint-600 disabled:opacity-65"
            >
              {saving ? 'Saving…' : vendor ? 'Save changes' : 'Add vendor'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default VendorForm
