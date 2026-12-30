import { useEffect, useState } from 'react'
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatFieldLabel,
  getRenewalCountdownLabel,
} from '../lib/formatters.js'
import { IconCheck, IconClose, IconCopy, IconEdit, IconTrash } from './Icons.jsx'
import StatusBadge from './StatusBadge.jsx'

const PRIMARY_FIELDS = new Set([
  'vendor_name',
  'subscription_name',
  'annual_cost',
  'billing_cycle',
  'renewal_date',
  'renewal_status',
  'notes',
])

function formatMetadataValue(key, value) {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'object') return JSON.stringify(value)
  if ((key.endsWith('_at') || key.includes('timestamp')) && typeof value === 'string') {
    return formatDateTime(value)
  }
  return String(value)
}

function VendorDetailDrawer({ vendor, onClose, onEdit, onDelete }) {
  const [copiedId, setCopiedId] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  if (!vendor) return null

  const annualCost = Number(vendor.annual_cost) || 0
  const metadataEntries = Object.entries(vendor).filter(([key]) => !PRIMARY_FIELDS.has(key))

  const handleCopyId = async () => {
    if (!vendor.id || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(String(vendor.id))
      setCopiedId(true)
      setTimeout(() => setCopiedId(false), 1800)
    } catch {
      // Clipboard may be unavailable
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-drawer-title"
    >
      <div
        className="fixed inset-0 bg-ink-primary/20 backdrop-blur-[1px] animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-subtle bg-surface-white shadow-card animate-slide-in-right">
        <div className="flex items-start justify-between gap-4 border-b border-subtle px-6 py-5">
          <div className="min-w-0">
            <h2 id="vendor-drawer-title" className="truncate text-lg font-bold text-ink-primary">
              {vendor.vendor_name}
            </h2>
            <p className="mt-0.5 truncate text-sm text-ink-secondary">{vendor.subscription_name || 'Subscription'}</p>
            <div className="mt-3">
              <StatusBadge status={vendor.renewal_status} size="xs" />
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close vendor details"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-base hover:text-ink-primary"
          >
            <IconClose className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6 scrollbar-thin">
          <div className="rounded-xl border border-subtle bg-base p-4">
            <p className="text-xs font-medium text-ink-secondary">Annual cost</p>
            <p className="mt-1 text-2xl font-bold text-ink-primary tabular-nums">
              {formatCurrency(annualCost)}
            </p>
            <p className="mt-1 text-xs text-ink-secondary tabular-nums">
              {formatCurrency(annualCost / 12)} monthly equivalent · {vendor.billing_cycle || 'Annual'} billing
            </p>
          </div>

          <dl className="divide-y divide-subtle rounded-xl border border-subtle bg-surface-white">
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="text-ink-secondary">Renewal date</dt>
              <dd className="font-semibold text-ink-primary tabular-nums">{formatDate(vendor.renewal_date)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="text-ink-secondary">Timeline</dt>
              <dd className="font-medium text-ink-secondary tabular-nums">
                {getRenewalCountdownLabel(vendor.renewal_date, vendor.renewal_status)}
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="mb-2 text-xs font-semibold text-ink-secondary">Notes</h3>
            <div className="rounded-xl border border-subtle bg-base p-4">
              {vendor.notes ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-secondary">
                  {vendor.notes}
                </p>
              ) : (
                <p className="text-sm text-ink-secondary">No notes added.</p>
              )}
            </div>
          </div>

          {metadataEntries.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-semibold text-ink-secondary">Record details</h3>
              <dl className="divide-y divide-subtle rounded-xl border border-subtle bg-surface-white">
                {metadataEntries.map(([key, value]) => (
                  <div key={key} className="flex items-start justify-between gap-4 px-4 py-2.5 text-xs">
                    <dt className="shrink-0 font-medium text-ink-secondary">{formatFieldLabel(key)}</dt>
                    <dd className="min-w-0 break-all text-right font-mono text-[11px] text-ink-primary">
                      {key === 'id' ? (
                        <button
                          type="button"
                          onClick={handleCopyId}
                          title="Copy ID"
                          className="inline-flex items-center gap-1.5 rounded px-1 py-0.5 hover:bg-base"
                        >
                          <span className="max-w-[180px] truncate">{String(value)}</span>
                          {copiedId ? (
                            <IconCheck className="h-3.5 w-3.5 shrink-0 text-mint-600" />
                          ) : (
                            <IconCopy className="h-3.5 w-3.5 shrink-0 text-ink-secondary" />
                          )}
                        </button>
                      ) : (
                        formatMetadataValue(key, value)
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-subtle bg-base px-6 py-4">
          <button
            type="button"
            onClick={() => onDelete(vendor)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-subtle bg-surface-white px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-base hover:text-red-700"
          >
            <IconTrash className="h-3.5 w-3.5" />
            Delete
          </button>

          <button
            type="button"
            onClick={() => onEdit(vendor)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent-mint px-4 py-2 text-xs font-semibold text-ink-primary shadow-sm transition hover:bg-mint-600"
          >
            <IconEdit className="h-3.5 w-3.5" />
            Edit vendor
          </button>
        </div>
      </aside>
    </div>
  )
}

export default VendorDetailDrawer
