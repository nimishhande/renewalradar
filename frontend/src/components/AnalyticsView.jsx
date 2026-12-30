import { useMemo } from 'react'
import { getBillingCycleBreakdown } from '../lib/constants.js'
import { formatCompactCurrency, formatCurrency } from '../lib/formatters.js'
import { SpendingChart, StatusDonutChart } from './SpendingChart.jsx'
import StatCard from './StatCard.jsx'

function AnalyticsView({ vendors, metrics, loading, compactCurrency = false, onSelectVendor }) {
  const formatMoney = (value) =>
    compactCurrency ? formatCompactCurrency(value) : formatCurrency(value, { whole: true })

  const cycleBreakdown = useMemo(() => getBillingCycleBreakdown(vendors), [vendors])

  const topVendors = useMemo(() => {
    return vendors
      .filter((vendor) => vendor.renewal_status !== 'Cancelled')
      .sort((a, b) => (Number(b.annual_cost) || 0) - (Number(a.annual_cost) || 0))
      .slice(0, 5)
  }, [vendors])

  const maxVendorSpend = topVendors.length > 0 ? Number(topVendors[0].annual_cost) || 0 : 0

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          label="Average Contract Value"
          value={formatMoney(metrics.averageAnnualCost)}
          detail="Per active vendor per year"
          loading={loading}
        />
        <StatCard
          label="Due in Next 90 Days"
          value={formatMoney(metrics.next90DaysSpend)}
          detail="Scheduled renewal spend"
          loading={loading}
        />
        <StatCard
          label="Largest Vendor"
          value={metrics.topVendor ? formatMoney(metrics.topVendor.annual_cost) : '—'}
          detail={metrics.topVendor ? metrics.topVendor.vendor_name : 'No active vendors'}
          loading={loading}
          onClick={metrics.topVendor ? () => onSelectVendor(metrics.topVendor) : undefined}
        />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <SpendingChart vendors={vendors} compactCurrency={compactCurrency} />
        </div>

        <section className="flex flex-col rounded-2xl border border-subtle bg-surface-white p-6 shadow-sm xl:col-span-5">
          <h2 className="text-[15px] font-semibold text-ink-primary">Spend by status</h2>
          <p className="mt-0.5 text-xs text-ink-secondary
">Annual commitment grouped by status.</p>
          <div className="mt-6 flex flex-1 items-center">
            <StatusDonutChart vendors={vendors} compactCurrency={compactCurrency} />
          </div>
        </section>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-2xl border border-subtle bg-surface-white p-6 shadow-sm xl:col-span-7">
          <h2 className="text-[15px] font-semibold text-ink-primary">Top vendors</h2>
          <p className="mt-0.5 text-xs text-ink-secondary
">Highest annual spend among active vendors.</p>

          {topVendors.length === 0 ? (
            <p className="mt-6 py-8 text-center text-sm text-ink-secondary
">No active vendors to rank yet.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {topVendors.map((vendor) => {
                const cost = Number(vendor.annual_cost) || 0
                const barWidth = maxVendorSpend > 0 ? Math.max((cost / maxVendorSpend) * 100, 3) : 0
                return (
                  <button
                    key={vendor.id}
                    type="button"
                    onClick={() => onSelectVendor(vendor)}
                    className="group block w-full text-left"
                  >
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-semibold text-ink-primary group-hover:text-mint-700">
                        {vendor.vendor_name}
                      </span>
                      <span className="shrink-0 font-semibold text-ink-primary tabular-nums">
                        {formatMoney(cost)}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-base">
                      <div
                        className="h-full rounded-full transition-all duration-500 group-hover:bg-mint-500"
                        style={{ width: `${barWidth}%`, backgroundColor: '#1FAE96' }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-subtle bg-surface-white p-6 shadow-sm xl:col-span-5">
          <h2 className="text-[15px] font-semibold text-ink-primary">Billing cycles</h2>
          <p className="mt-0.5 text-xs text-ink-secondary
">Active spend by billing frequency.</p>

          <div className="mt-6 space-y-5">
            {cycleBreakdown.map((item) => (
              <div key={item.cycle} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
                    <span className="font-medium text-ink-primary">{item.cycle}</span>
                    <span className="text-xs text-ink-secondary
 tabular-nums">({item.count})</span>
                  </div>
                  <span className="font-semibold text-ink-primary tabular-nums">{formatMoney(item.spend)}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-base">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(item.share, item.spend > 0 ? 2 : 0)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </section>
    </div>
  )
}

export default AnalyticsView
