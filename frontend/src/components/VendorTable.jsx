import { useMemo, useState } from 'react'
import { formatCurrency, formatDate } from '../lib/formatters.js'

const statuses = ['Active', 'Under Review', 'Renewed', 'Cancelled']

function VendorTable({ vendors, loading, onEdit, onDelete }) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [sortDirection, setSortDirection] = useState('asc')

  const visibleVendors = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return vendors
      .filter((vendor) => {
        const matchesQuery =
          !normalizedQuery ||
          [vendor.vendor_name, vendor.subscription_name]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(normalizedQuery))
        const matchesStatus =
          statusFilter === 'All statuses' || vendor.renewal_status === statusFilter
        return matchesQuery && matchesStatus
      })
      .sort((left, right) => {
        const leftDate = left.renewal_date || '9999-12-31'
        const rightDate = right.renewal_date || '9999-12-31'
        return sortDirection === 'asc'
          ? leftDate.localeCompare(rightDate)
          : rightDate.localeCompare(leftDate)
      })
  }, [vendors, query, statusFilter, sortDirection])

  const handleSort = () => {
    setSortDirection((direction) => (direction === 'asc' ? 'desc' : 'asc'))
  }

  return (
    <section className="panel vendor-panel" id="vendors-section" aria-labelledby="vendor-list-title">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">DIRECTORY</p>
          <h2 id="vendor-list-title">Vendors</h2>
          <p className="panel-subtitle">A clear view of every subscription and renewal.</p>
        </div>
        <span className="record-count">
          {vendors.length} {vendors.length === 1 ? 'vendor' : 'vendors'}
        </span>
      </div>

      <div className="table-toolbar">
        <label className="search-field">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <span className="sr-only">Search vendors</span>
          <input
            type="search"
            placeholder="Search vendors or subscriptions"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="filter-field">
          <span className="sr-only">Filter by status</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option>All statuses</option>
            {statuses.map((status) => <option key={status}>{status}</option>)}
          </select>
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m5 7.5 5 5 5-5" />
          </svg>
        </label>
      </div>

      {loading ? (
        <div className="table-state" role="status">
          <span className="spinner" aria-hidden="true" />
          Loading vendor records…
        </div>
      ) : visibleVendors.length === 0 ? (
        <div className="table-state empty-state">
          <div className="empty-state-icon" aria-hidden="true">⌕</div>
          <h3>{vendors.length === 0 ? 'No vendors yet' : 'No vendors match your search'}</h3>
          <p>
            {vendors.length === 0
              ? 'Add your first subscription to start tracking renewals.'
              : 'Try changing your search or status filter.'}
          </p>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="vendor-table">
            <thead>
              <tr>
                <th scope="col">Vendor</th>
                <th scope="col">Subscription</th>
                <th scope="col">Annual cost</th>
                <th scope="col">Billing cycle</th>
                <th scope="col">
                  <button className="sort-button" type="button" onClick={handleSort}>
                    Renewal date
                    <span aria-label={sortDirection === 'asc' ? 'sorted ascending' : 'sorted descending'}>
                      {sortDirection === 'asc' ? '↑' : '↓'}
                    </span>
                  </button>
                </th>
                <th scope="col">Status</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {visibleVendors.map((vendor) => (
                <tr key={vendor.id}>
                  <td>
                    <div className="vendor-name-cell">
                      <span className="vendor-avatar" aria-hidden="true">
                        {(vendor.vendor_name || '?').slice(0, 1).toUpperCase()}
                      </span>
                      <span className="vendor-name">{vendor.vendor_name}</span>
                    </div>
                  </td>
                  <td className="subscription-cell">{vendor.subscription_name}</td>
                  <td className="cost-cell">{formatCurrency(vendor.annual_cost)}</td>
                  <td>{vendor.billing_cycle || '—'}</td>
                  <td className="date-cell">{formatDate(vendor.renewal_date)}</td>
                  <td>
                    <span className={`status-badge status-${(vendor.renewal_status || 'active').toLowerCase().replaceAll(' ', '-')}`}>
                      <span className="status-dot" aria-hidden="true" />
                      {vendor.renewal_status || 'Active'}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="icon-button"
                        type="button"
                        aria-label={`Edit ${vendor.vendor_name}`}
                        title="Edit vendor"
                        onClick={() => onEdit(vendor)}
                      >
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path d="m12.5 4.2 3.3 3.3M3.5 16.5l3.4-.7 9-9a1.8 1.8 0 0 0-2.6-2.6l-9 9-.8 3.3Z" />
                        </svg>
                      </button>
                      <button
                        className="icon-button danger-action"
                        type="button"
                        aria-label={`Delete ${vendor.vendor_name}`}
                        title="Delete vendor"
                        onClick={() => onDelete(vendor)}
                      >
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path d="M4.5 6h11m-9.8 0 .6 10h7.4l.6-10M8 6V4h4v2m-3 3v4m2-4v4" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && visibleVendors.length > 0 && (
        <div className="table-footer">
          Showing <strong>{visibleVendors.length}</strong> of <strong>{vendors.length}</strong> vendors
        </div>
      )}
    </section>
  )
}

export default VendorTable
