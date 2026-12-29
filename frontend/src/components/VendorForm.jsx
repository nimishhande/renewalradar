import { useState } from 'react'
import { getErrorMessage } from '../lib/errors.js'

const billingCycles = ['Monthly', 'Quarterly', 'Annual']
const statuses = ['Active', 'Under Review', 'Renewed', 'Cancelled']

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

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !saving && onClose()}>
      <section className="vendor-modal" role="dialog" aria-modal="true" aria-labelledby="vendor-form-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">VENDOR DETAILS</p>
            <h2 id="vendor-form-title">{vendor ? 'Edit vendor' : 'Add vendor'}</h2>
            <p className="panel-subtitle">Keep subscription information up to date.</p>
          </div>
          <button className="modal-close icon-button" type="button" aria-label="Close form" onClick={onClose} disabled={saving}>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="form-field">
              <span>Vendor name <span className="required-mark">*</span></span>
              <input name="vendor_name" value={form.vendor_name} onChange={updateField} required autoFocus placeholder="e.g. Figma" />
            </label>
            <label className="form-field">
              <span>Subscription name <span className="required-mark">*</span></span>
              <input name="subscription_name" value={form.subscription_name} onChange={updateField} required placeholder="e.g. Organization Plan" />
            </label>
            <label className="form-field">
              <span>Annual cost (₹) <span className="required-mark">*</span></span>
              <input name="annual_cost" type="number" min="0" step="0.01" value={form.annual_cost} onChange={updateField} required placeholder="0" />
            </label>
            <label className="form-field">
              <span>Billing cycle</span>
              <select name="billing_cycle" value={form.billing_cycle} onChange={updateField}>
                {billingCycles.map((cycle) => <option key={cycle}>{cycle}</option>)}
              </select>
            </label>
            <label className="form-field">
              <span>Renewal date <span className="required-mark">*</span></span>
              <input name="renewal_date" type="date" value={form.renewal_date} onChange={updateField} required />
            </label>
            <label className="form-field">
              <span>Status</span>
              <select name="renewal_status" value={form.renewal_status} onChange={updateField}>
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label className="form-field form-field-wide">
              <span>Notes <span className="optional-label">Optional</span></span>
              <textarea name="notes" value={form.notes} onChange={updateField} rows="3" placeholder="Add context for this subscription…" />
            </label>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="form-actions">
            <button className="button button-secondary" type="button" onClick={onClose} disabled={saving}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : vendor ? 'Save changes' : 'Add vendor'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default VendorForm
