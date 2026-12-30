import { useMemo, useState } from 'react'
import { getStatusMeta, RENEWAL_STATUSES, STATUS_META } from '../lib/constants.js'
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  getDaysUntilRenewal,
  getRenewalCountdownLabel,
  toISODateString,
} from '../lib/formatters.js'
import { IconAlertTriangle, IconChevronLeft, IconChevronRight } from './Icons.jsx'
import StatusBadge from './StatusBadge.jsx'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function getStartOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

function CalendarView({ vendors, compactCurrency = false, onSelectVendor }) {
  const [today] = useState(getStartOfToday)
  const todayKey = useMemo(() => toISODateString(today), [today])

  const [cursor, setCursor] = useState(() => ({ year: today.getFullYear(), month: today.getMonth() }))
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey)
  const [hideCancelled, setHideCancelled] = useState(true)

  const formatMoney = (value) =>
    compactCurrency ? formatCompactCurrency(value) : formatCurrency(value, { whole: true })

  const visibleVendors = useMemo(
    () => (hideCancelled ? vendors.filter((v) => v.renewal_status !== 'Cancelled') : vendors),
    [vendors, hideCancelled],
  )

  const renewalsByDate = useMemo(() => {
    const map = new Map()
    visibleVendors.forEach((vendor) => {
      if (!vendor.renewal_date) return
      const key = vendor.renewal_date.slice(0, 10)
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(vendor)
    })
    return map
  }, [visibleVendors])

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(cursor.year, cursor.month, 1)
    const startWeekday = firstOfMonth.getDay()
    const gridStart = new Date(cursor.year, cursor.month, 1 - startWeekday)

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index)
      const key = toISODateString(date)
      return {
        key,
        dayNumber: date.getDate(),
        inCurrentMonth: date.getMonth() === cursor.month,
        isToday: key === todayKey,
        items: renewalsByDate.get(key) || [],
      }
    })
  }, [cursor, todayKey, renewalsByDate])

  const monthPrefix = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`
  const monthRenewals = useMemo(
    () =>
      visibleVendors
        .filter((vendor) => vendor.renewal_date && vendor.renewal_date.startsWith(monthPrefix))
        .sort((a, b) => a.renewal_date.localeCompare(b.renewal_date)),
    [visibleVendors, monthPrefix],
  )

  const monthSpend = useMemo(
    () => monthRenewals.reduce((sum, v) => sum + (Number(v.annual_cost) || 0), 0),
    [monthRenewals],
  )

  const overdueRenewals = useMemo(
    () =>
      vendors
        .filter((v) => v.renewal_status !== 'Cancelled' && v.renewal_date)
        .map((v) => ({ ...v, daysUntil: getDaysUntilRenewal(v.renewal_date) }))
        .filter((v) => v.daysUntil !== null && v.daysUntil < 0)
        .sort((a, b) => a.daysUntil - b.daysUntil),
    [vendors],
  )

  const selectedItems = renewalsByDate.get(selectedDateKey) || []

  return (
    <div className="space-y-6">
      {overdueRenewals.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-red-200 bg-red-50">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <IconAlertTriangle className="h-4.5 w-4.5 shrink-0 text-red-600" />
              <h2 className="text-sm font-semibold text-red-800">
                Past due ({overdueRenewals.length})
              </h2>
            </div>
            <span className="shrink-0 text-xs font-semibold tabular-nums text-red-700">
              {formatCompactCurrency(overdueRenewals.reduce((s, v) => s + (Number(v.annual_cost) || 0), 0))} overdue
            </span>
          </div>
          <div className="max-h-48 divide-y divide-red-100 overflow-y-auto border-t border-red-100 bg-surface-white/60">
            {overdueRenewals.map((vendor) => (
              <button
                key={vendor.id}
                type="button"
                onClick={() => onSelectVendor(vendor)}
                className="flex w-full items-center justify-between gap-3 px-4 py-2 text-left transition hover:bg-red-50/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-red-500" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-primary">{vendor.vendor_name}</p>
                    <p className="text-xs text-red-600 tabular-nums">
                      {formatDate(vendor.renewal_date)} · {getRenewalCountdownLabel(vendor.renewal_date, vendor.renewal_status)}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-ink-primary tabular-nums">
                  {formatCompactCurrency(vendor.annual_cost)}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="overflow-hidden rounded-2xl border border-subtle bg-surface-white shadow-sm xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-subtle px-5 py-4">
            <div className="flex items-center gap-3">
              <h2 className="min-w-[155px] text-base font-bold text-ink-primary">
                {MONTH_NAMES[cursor.month]} {cursor.year}
              </h2>
              <div className="inline-flex items-center rounded-lg border border-subtle bg-surface-white p-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setCursor((prev) =>
                      prev.month === 0 ? { year: prev.year - 1, month: 11 } : { year: prev.year, month: prev.month - 1 },
                    )
                  }
                  aria-label="Previous month"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-ink-secondary transition hover:bg-base hover:text-ink-primary"
                >
                  <IconChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCursor({ year: today.getFullYear(), month: today.getMonth() })
                    setSelectedDateKey(todayKey)
                  }}
                  className="px-2.5 text-xs font-semibold text-mint-700 transition hover:text-mint-800"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCursor((prev) =>
                      prev.month === 11 ? { year: prev.year + 1, month: 0 } : { year: prev.year, month: prev.month + 1 },
                    )
                  }
                  aria-label="Next month"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-ink-secondary transition hover:bg-base hover:text-ink-primary"
                >
                  <IconChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="font-medium text-ink-secondary tabular-nums">
                {formatMoney(monthSpend)} · {monthRenewals.length} due
              </span>
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-ink-secondary">
                <input
                  type="checkbox"
                  checked={hideCancelled}
                  onChange={(event) => setHideCancelled(event.target.checked)}
                  className="h-3.5 w-3.5 rounded border-mint-300 text-mint-600 focus:ring-mint-500"
                />
                Hide cancelled
              </label>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-subtle bg-base">
            {WEEKDAYS.map((day) => (
              <div key={day} className="px-2 py-2.5 text-center text-xs font-semibold text-ink-secondary">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-subtle">
            {calendarDays.map((cell) => {
              const isSelected = cell.key === selectedDateKey
              return (
                <div
                  key={cell.key}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedDateKey(cell.key)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      setSelectedDateKey(cell.key)
                    }
                  }}
                  className={`min-h-[76px] cursor-pointer p-1.5 transition focus:outline-none focus:ring-2 focus:ring-inset focus:ring-mint-500 sm:min-h-[96px] sm:p-2 ${
                    cell.inCurrentMonth ? 'bg-base' : 'bg-base/60'
                  } ${isSelected ? 'bg-mint-50 ring-2 ring-inset ring-mint-600' : 'hover:bg-base'}`}
                >
                  <span
                    className={`inline-flex h-6 min-w-[24px] items-center justify-center rounded-full px-1 text-xs font-semibold tabular-nums ${
                      cell.isToday
                        ? 'bg-mint-100 text-mint-800'
                        : cell.inCurrentMonth
                          ? 'text-ink-primary'
                          : 'text-ink-secondary'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>

                  {cell.items.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1 sm:hidden">
                      {cell.items.slice(0, 4).map((vendor) => (
                        <span
                          key={vendor.id}
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: getStatusMeta(vendor.renewal_status).hex }}
                        />
                      ))}
                    </div>
                  )}

                  <div className="mt-1.5 hidden space-y-1 sm:block">
                    {cell.items.slice(0, 2).map((vendor) => (
                      <button
                        key={vendor.id}
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          setSelectedDateKey(cell.key)
                          onSelectVendor(vendor)
                        }}
                        className={`block w-full truncate rounded border-l-2 px-1.5 py-0.5 text-left text-[11px] font-medium transition ${getStatusMeta(vendor.renewal_status).calendarPill}`}
                      >
                        {vendor.vendor_name}
                      </button>
                    ))}
                    {cell.items.length > 2 && (
                      <p className="px-1 text-[11px] font-medium text-ink-secondary">+{cell.items.length - 2} more</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-subtle bg-base px-5 py-3 text-xs font-medium text-ink-secondary">
            {RENEWAL_STATUSES.map((status) => (
              <span key={status} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_META[status].hex }} />
                {status}
              </span>
            ))}
          </div>
        </section>

        <aside className="xl:col-span-4">
          <section className="overflow-hidden rounded-2xl border border-subtle bg-surface-white shadow-sm">
            <div className="border-b border-subtle px-5 py-4">
              <p className="text-xs font-medium text-ink-secondary">Selected date</p>
              <h3 className="mt-0.5 text-[15px] font-semibold text-ink-primary">{formatDate(selectedDateKey)}</h3>
            </div>

            {selectedItems.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-ink-secondary">No renewals on this date.</p>
            ) : (
              <div className="divide-y divide-subtle">
                {selectedItems.map((vendor) => (
                  <button
                    key={vendor.id}
                    type="button"
                    onClick={() => onSelectVendor(vendor)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-base"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink-primary">{vendor.vendor_name}</p>
                      <p className="truncate text-xs text-ink-secondary">{vendor.subscription_name}</p>
                      <div className="mt-1.5">
                        <StatusBadge status={vendor.renewal_status} size="xs" />
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-ink-primary tabular-nums">
                      {formatMoney(vendor.annual_cost)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}

export default CalendarView
