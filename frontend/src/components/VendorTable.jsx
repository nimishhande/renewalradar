import { useMemo, useState } from 'react'
import { RENEWAL_STATUSES } from '../lib/constants.js'
import {
  exportVendorsToCsv,
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  getDaysUntilRenewal,
  getRenewalCountdownLabel,
} from '../lib/formatters.js'
import {
  IconArrowDown,
  IconArrowUp,
  IconArrowUpDown,
  IconChevronDown,
  IconDownload,
  IconEdit,
  IconPlus,
  IconSearch,
  IconTrash,
} from './Icons.jsx'
import StatusBadge from './StatusBadge.jsx'

const COLUMNS = [
  { id: 'vendor_name', label: 'Vendor', align: 'left' },
  { id: 'subscription_name', label: 'Plan', align: 'left' },
  { id: 'annual_cost', label: 'Annual cost', align: 'right' },
  { id: 'renewal_date', label: 'Renewal date', align: 'left' },
  { id: 'renewal_status', label: 'Status', align: 'left' },
]

function SortIcon({ active, direction }) {
  if (!active) return <IconArrowUpDown className="h-3.5 w-3.5 text-ink-secondary" />
  return direction === 'asc' ? (
    <IconArrowUp className="h-3.5 w-3.5 text-mint-700" />
  ) : (
    <IconArrowDown className="h-3.5 w-3.5 text-mint-700" />
  )
}

function VendorTable({
  vendors,
  loading,
  compactCurrency = false,
  onSelectVendor,
  onAdd,
  onEdit,
  onDelete,
}) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortConfig, setSortConfig] = useState({ key: 'renewal_date', direction: 'asc' })

  const visibleVendors = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const filtered = vendors.filter((vendor) => {
      const matchesQuery =
        !normalizedQuery ||
        [
          vendor.vendor_name,
          vendor.subscription_name,
          vendor.billing_cycle,
          vendor.renewal_status,
          vendor.notes,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(normalizedQuery))

      const matchesStatus =
        statusFilter === 'All' || (vendor.renewal_status || 'Active') === statusFilter

      return matchesQuery && matchesStatus
    })

    const { key, direction } = sortConfig
    const multiplier = direction === 'asc' ? 1 : -1

    return [...filtered].sort((left, right) => {
      if (key === 'annual_cost') {
        return ((Number(left.annual_cost) || 0) - (Number(right.annual_cost) || 0)) * multiplier
      }
      if (key === 'renewal_date') {
        const l = left.renewal_date || '9999-12-31'
        const r = right.renewal_date || '9999-12-31'
        return l.localeCompare(r) * multiplier
      }
      return String(left[key] ?? '').toLowerCase().localeCompare(String(right[key] ?? '').toLowerCase()) * multiplier
    })
  }, [vendors, query, statusFilter, sortConfig])

  const visibleAnnualSum = useMemo(
    () =>
      visibleVendors
        .filter((vendor) => vendor.renewal_status !== 'Cancelled')
        .reduce((sum, vendor) => sum + (Number(vendor.annual_cost) || 0), 0),
    [visibleVendors],
  )

  const handleSort = (columnKey) => {
    setSortConfig((current) => {
      if (current.key === columnKey) {
        return { key: columnKey, direction: current.direction === 'asc' ? 'desc' : 'asc' }
      }
      return { key: columnKey, direction: columnKey === 'annual_cost' ? 'desc' : 'asc' }
    })
  }

  const formatMoney = (value) =>
    compactCurrency ? formatCompactCurrency(value) : formatCurrency(value, { whole: true })

  const hasFilters = query.trim() !== '' || statusFilter !== 'All'

  return (
    <section className="overflow-hidden rounded-2xl border border-subtle bg-surface-white shadow-sm" aria-label="Vendor directory">
      {/* Simple toolbar */}
      <div className="flex flex-col gap-3 border-b border-subtle p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <label className="relative flex min-w-[210px] flex-1 items-center sm:max-w-xs">
            <IconSearch className="pointer-events-none absolute left-3 h-4 w-4 text-ink-secondary" />
            <span className="sr-only">Search vendors</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search vendors or plans…"
              className="w-full rounded-lg border border-subtle bg-surface-white py-2 pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-secondary transition focus:border-mint-500 focus:outline-none focus:ring-4 focus:ring-mint-500/15"
            />
          </label>

          <div className="relative">
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="appearance-none rounded-lg border border-subtle bg-surface-white py-2 pl-3 pr-8 text-sm font-medium text-ink-primary transition focus:border-mint-500 focus:outline-none focus:ring-4 focus:ring-mint-500/15 cursor-pointer"
            >
              <option value="All">All statuses</option>
              {RENEWAL_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <IconChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportVendorsToCsv(visibleVendors)}
            disabled={visibleVendors.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-subtle bg-surface-white px-3 py-2 text-xs font-semibold text-ink-primary transition hover:bg-base hover:text-ink-primary disabled:opacity-50"
          >
            <IconDownload className="h-3.5 w-3.5 text-ink-secondary" />
            Export
          </button>
        </div>
      </div>

      {/* States / Table */}
      {loading ? (
        <div className="space-y-3 p-6" role="status">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-base" />
          ))}
        </div>
      ) : visibleVendors.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <h3 className="text-base font-semibold text-ink-primary">
            {vendors.length === 0 ? 'No vendors yet' : 'No matching vendors'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-ink-secondary">
            {vendors.length === 0
              ? 'Add your first vendor subscription to track its renewal date and annual cost.'
              : 'Try clearing your search or choosing another status filter.'}
          </p>
          <div className="mt-5 flex items-center gap-2.5">
            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setStatusFilter('All')
                }}
                className="rounded-lg border border-subtle bg-surface-white px-4 py-2 text-xs font-semibold text-ink-primary transition hover:bg-base hover:text-ink-primary"
              >
                Clear filters
              </button>
            ) : (
              onAdd && (
                <button
                  type="button"
                  onClick={onAdd}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent-mint px-4 py-2 text-xs font-semibold text-ink-primary transition hover:bg-mint-600"
                >
                  <IconPlus className="h-3.5 w-3.5" />
                  Add vendor
                </button>
              )
            )}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-subtle bg-base">
                {COLUMNS.map((column) => {
                  const isSorted = sortConfig.key === column.id
                  return (
                    <th
                      key={column.id}
                      scope="col"
                      className={`px-6 py-3 text-xs font-semibold text-ink-secondary ${
                        column.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(column.id)}
                        className={`group inline-flex items-center gap-1.5 transition hover:text-ink-primary ${
                          isSorted ? 'text-ink-primary' : ''
                        } ${column.align === 'right' ? 'flex-row-reverse' : ''}`}
                      >
                        <span>{column.label}</span>
                        <SortIcon active={isSorted} direction={sortConfig.direction} />
                      </button>
                    </th>
                  )
                })}
                <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-ink-secondary">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-subtle">
              {visibleVendors.map((vendor) => {
                const daysUntil = getDaysUntilRenewal(vendor.renewal_date)
                const isOverdue = vendor.renewal_status !== 'Cancelled' && daysUntil !== null && daysUntil < 0
                const isDueSoon =
                  vendor.renewal_status !== 'Cancelled' &&
                  daysUntil !== null &&
                  daysUntil >= 0 &&
                  daysUntil <= 30

                return (
                  <tr
                    key={vendor.id}
                    onClick={() => onSelectVendor(vendor)}
                    className="group cursor-pointer transition-colors hover:bg-base"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-ink-primary transition-colors group-hover:text-mint-600">
                        {vendor.vendor_name}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm text-ink-secondary">{vendor.subscription_name || '—'}</p>
                      <p className="text-xs text-ink-secondary">{vendor.billing_cycle || 'Annual'}</p>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <p className="text-sm font-semibold text-ink-primary tabular-nums">
                        {formatMoney(vendor.annual_cost)}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-ink-primary tabular-nums">
                        {formatDate(vendor.renewal_date)}
                      </p>
                      <p
                        className={`text-xs font-medium tabular-nums ${
                          isOverdue
                            ? 'text-red-600'
                            : isDueSoon
                              ? 'text-amber-600'
                              : 'text-ink-secondary'
                        }`}
                      >
                        {getRenewalCountdownLabel(vendor.renewal_date, vendor.renewal_status)}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={vendor.renewal_status} size="xs" />
                    </td>

                    <td className="px-6 py-4 text-right" onClick={(event) => event.stopPropagation()}>
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(vendor)}
                          aria-label={`Edit ${vendor.vendor_name}`}
                          title="Edit"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-base hover:text-mint-600"
                        >
                          <IconEdit className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(vendor)}
                          aria-label={`Delete ${vendor.vendor_name}`}
                          title="Delete"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-base hover:text-red-600"
                        >
                          <IconTrash className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {!loading && visibleVendors.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-subtle bg-base px-6 py-3 text-xs text-ink-secondary">
          <span className="tabular-nums">
            {visibleVendors.length} of {vendors.length} {vendors.length === 1 ? 'vendor' : 'vendors'}
          </span>
          <span className="tabular-nums">
            Active total:{' '}
            <strong className="font-semibold text-ink-primary">
              {formatCurrency(visibleAnnualSum, { whole: true })}
            </strong>
          </span>
        </div>
      )}
    </section>
  )
}

export default VendorTable
