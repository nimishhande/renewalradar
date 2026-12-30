import { useEffect } from 'react'
import { formatCurrency } from '../lib/formatters.js'
import { IconClose } from './Icons.jsx'

function ConfirmDeleteModal({ vendor, deleting, onCancel, onConfirm }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onCancel, deleting])

  if (!vendor) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/20 p-4 backdrop-blur-[1px] animate-fade-in"
      onMouseDown={(event) => event.target === event.currentTarget && !deleting && onCancel()}
    >
      <section
        className="w-full max-w-md rounded-2xl border border-subtle bg-surface-white p-6 shadow-modal animate-scale-in"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="delete-modal-title" className="text-lg font-bold tracking-tight text-ink-primary">
            Delete {vendor.vendor_name}?
          </h2>
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close confirmation"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-base hover:text-ink-primary"
          >
            <IconClose className="h-4.5 w-4.5" />
          </button>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          This permanently removes <strong className="font-semibold text-ink-primary">{vendor.subscription_name}</strong> ({formatCurrency(vendor.annual_cost, { whole: true })}/yr). This cannot be undone.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="rounded-lg border border-subtle bg-surface-white px-4 py-2 text-xs font-semibold text-ink-primary transition hover:bg-base hover:text-ink-primary disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(vendor)}
            disabled={deleting}
            className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-65"
          >
            {deleting ? 'Deleting…' : 'Delete vendor'}
          </button>
        </div>
      </section>
    </div>
  )
}

export default ConfirmDeleteModal
