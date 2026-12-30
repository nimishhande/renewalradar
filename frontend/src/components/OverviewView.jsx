import { useMemo } from 'react'
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatRelativeTime,
  getDaysUntilRenewal,
} from '../lib/formatters.js'
import { IconAlertTriangle, IconArrowRight } from './Icons.jsx'
import { SpendingChart } from './SpendingChart.jsx'
import StatCard from './StatCard.jsx'
import StatusBadge from './StatusBadge.jsx'

function OverviewView({
  vendors,
  metrics,
  loading,
  renewalWindowDays,
  compactCurrency,
  sessionActivity,
  onSelectVendor,
  onNavigate,
  onAddVendor,
}) {
  const formatMoney = (value) =>
    compactCurrency ? formatCompactCurrency(value) : formatCurrency(value, { whole: true })

  const upcomingList = useMemo(() => {
    return vendors
      .filter((vendor) => vendor.renewal_status !== 'Cancelled' && vendor.renewal_date)
      .map((vendor) => ({
        ...vendor,
        daysUntil: getDaysUntilRenewal(vendor.renewal_date),
      }))
      .filter((vendor) => vendor.daysUntil !== null)
      .sort((a, b) => a.daysUntil - b.daysUntil)
      .slice(0, 6)
  }, [vendors])

  // Only show Recent Activity when meaningful real records exist
  const activityFeed = useMemo(() => {
    const items = [...sessionActivity]
    const seenVendorIds = new Set(sessionActivity.map((item) => `${item.vendorId}:${item.type}`))

    vendors.forEach((vendor) => {
      if (vendor.updated_at && !seenVendorIds.has(`${vendor.id}:updated`)) {
        const isEdited = vendor.created_at && vendor.updated_at !== vendor.created_at
        items.push({
          id: `db-updated-${vendor.id}`,
          vendorId: vendor.id,
          type: isEdited ? 'updated' : 'created',
          title: isEdited ? `${vendor.vendor_name} updated` : `${vendor.vendor_name} added`,
          subtitle: `${vendor.subscription_name} · ${vendor.renewal_status || 'Active'}`,
          timestamp: vendor.updated_at,
          vendor,
        })
      } else if (vendor.created_at && !seenVendorIds.has(`${vendor.id}:created`)) {
        items.push({
          id: `db-created-${vendor.id}`,
          vendorId: vendor.id,
          type: 'created',
          title: `${vendor.vendor_name} added`,
          subtitle: `${vendor.subscription_name} · ${vendor.renewal_status || 'Active'}`,
          timestamp: vendor.created_at,
          vendor,
        })
      }
    })

    return items
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5)
  }, [vendors, sessionActivity])

  return (
    <div className="space-y-5">
      {/* Clean 3-KPI summary row */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3" aria-label="Key metrics">
        <StatCard
          label="Total Annual Spend"
          value={formatMoney(metrics.totalAnnualSpend)}
          detail={`${formatMoney(metrics.monthlyEquivalentSpend)} monthly equivalent`}
          loading={loading}
          onClick={() => onNavigate('analytics')}
        />

        <StatCard
          label="Active Subscriptions"
          value={metrics.liveSubscriptionsCount}
          detail={
            metrics.underReviewCount > 0
              ? `${metrics.underReviewCount} under review`
              : `${metrics.activeCount} active · ${metrics.renewedCount} renewed`
          }
          loading={loading}
          onClick={() => onNavigate('vendors')}
        />

        <StatCard
          label="Upcoming Renewals"
          value={metrics.upcomingRenewals.length}
          detail={
            metrics.upcomingRenewalSpend > 0
              ? `${formatMoney(metrics.upcomingRenewalSpend)} due within ${renewalWindowDays} days`
              : `Due within ${renewalWindowDays} days`
          }
          loading={loading}
          onClick={() => onNavigate('calendar')}
        />
      </section>

      {/* Overdue alert only when real overdue records exist */}
      {!loading && metrics.overdueRenewals.length > 0 && (
        <div className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-ink-primary">
          <div className="flex min-w-0 items-center gap-2.5">
            <IconAlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
            <p className="truncate font-medium">
              {metrics.overdueRenewals.length}{' '}
              {metrics.overdueRenewals.length === 1 ? 'renewal is' : 'renewals are'} past due.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-mint-700 underline underline-offset-4 hover:text-mint-800"
          >
            Review calendar <span aria-hidden="true">→</span>
          </button>
        </div>
      )}

      {/* Main 2-column grid */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <SpendingChart vendors={vendors} compactCurrency={compactCurrency} />
        </div>

        {/* Clean Upcoming Renewals list */}
        <section className="flex flex-col rounded-2xl border border-subtle bg-surface-white shadow-sm xl:col-span-5">
          <div className="flex items-center justify-between gap-3 border-b border-subtle px-6 py-4">
            <h2 className="text-[15px] font-semibold text-ink-primary">
              Upcoming renewals
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('vendors')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-mint-700 transition hover:text-mint-800"
            >
              All vendors
              <IconArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="h-11 animate-pulse rounded-lg bg-base" />
              ))}
            </div>
          ) : upcomingList.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <p className="text-sm font-semibold text-ink-primary">No upcoming renewals</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Add a vendor subscription to start tracking renewal dates.
              </p>
              <button
                type="button"
                onClick={onAddVendor}
                className="mt-4 rounded-xl bg-accent-mint px-4 py-2 text-xs font-semibold text-ink-primary transition hover:bg-mint-600"
              >
                Add vendor
              </button>
            </div>
          ) : (
            <div className="divide-y divide-subtle">
              {upcomingList.map((vendor) => (
                <button
                  key={vendor.id}
                  type="button"
                  onClick={() => onSelectVendor(vendor)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-3.5 text-left transition hover:bg-base"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-primary">
                      {vendor.vendor_name}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-secondary tabular-nums">
                      {formatDate(vendor.renewal_date)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3.5">
                    <span className="text-sm font-semibold text-ink-primary tabular-nums">
                      {formatMoney(vendor.annual_cost)}
                    </span>
                    <StatusBadge status={vendor.renewal_status} size="xs" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </section>

      {/* Recent Activity — rendered only when real timestamped activity exists */}
      {!loading && activityFeed.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-subtle bg-surface-white shadow-sm">
          <div className="border-b border-subtle px-6 py-4">
            <h2 className="text-[15px] font-semibold text-ink-primary">Recent activity</h2>
          </div>
          <div className="divide-y divide-subtle">
            {activityFeed.map((item) => {
              const dotClass =
                item.type === 'deleted'
                  ? 'bg-red-500'
                  : item.type === 'updated'
                    ? 'bg-mint-600'
                    : 'bg-amber-500'

              const row = (
                <div className="flex w-full items-center justify-between gap-4 px-6 py-3.5 text-left">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`} aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink-primary">{item.title}</p>
                      <p className="truncate text-xs text-ink-secondary">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-ink-secondary tabular-nums">
                    {formatRelativeTime(item.timestamp)}
                  </span>
                </div>
              )

              return item.vendor ? (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectVendor(item.vendor)}
                  className="block w-full transition hover:bg-base"
                >
                  {row}
                </button>
              ) : (
                <div key={item.id}>{row}</div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

export default OverviewView
