import { useMemo, useState } from 'react'
import { getMonthlyRenewalForecast, getStatusBreakdown } from '../lib/constants.js'
import { formatCompactCurrency, formatCurrency } from '../lib/formatters.js'

// Light sage/white palette for the renewal forecast chart.
export function SpendingChart({ vendors, compactCurrency = false }) {
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const forecast = useMemo(() => getMonthlyRenewalForecast(vendors), [vendors])
  const maxMonthly = useMemo(() => Math.max(...forecast.map((item) => item.total), 0), [forecast])
  const forecastTotal = useMemo(() => forecast.reduce((sum, item) => sum + item.total, 0), [forecast])

  const formatMoney = (value) =>
    compactCurrency ? formatCompactCurrency(value) : formatCurrency(value, { whole: true })

  const activeBucket = hoveredIndex !== null ? forecast[hoveredIndex] : null

  const yMax = useMemo(() => {
    if (maxMonthly <= 0) return 1000
    const magnitude = 10 ** Math.floor(Math.log10(maxMonthly))
    const normalized = maxMonthly / magnitude
    if (normalized <= 1.2) return 1.2 * magnitude
    if (normalized <= 2) return 2 * magnitude
    if (normalized <= 2.5) return 2.5 * magnitude
    if (normalized <= 5) return 5 * magnitude
    return 10 * magnitude
  }, [maxMonthly])

  const gridTicks = [0, 0.25, 0.5, 0.75, 1]

  return (
    <section className="flex flex-col rounded-2xl border border-subtle bg-surface-white p-6 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h2 className="text-[15px] font-semibold text-ink-primary">
            Spending overview
          </h2>
          <p className="mt-0.5 text-xs text-ink-secondary">
            {activeBucket
              ? `${activeBucket.fullLabel} · ${activeBucket.count} ${activeBucket.count === 1 ? 'renewal' : 'renewals'}`
              : 'Scheduled renewal spend over the next 12 months'}
          </p>
        </div>

        <p className="text-xl font-bold tracking-tight text-ink-primary tabular-nums">
          {formatMoney(activeBucket ? activeBucket.total : forecastTotal)}
        </p>
      </div>

      {maxMonthly <= 0 ? (
        <div className="mt-6 flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-subtle/60 bg-base px-4 text-center">
          <p className="text-sm font-semibold text-ink-primary">
            No upcoming renewals scheduled
          </p>
          <p className="mt-1 max-w-sm text-xs text-ink-secondary">
            Add active vendors with renewal dates in the next 12 months to see projected spend here.
          </p>
        </div>
      ) : (
        <div className="mt-6 flex h-56 gap-3">
          <div className="hidden w-14 shrink-0 flex-col justify-between pb-7 text-right text-xs text-ink-secondary tabular-nums sm:flex">
            {[...gridTicks].reverse().map((tick) => (
              <span key={tick} className="leading-none">
                {tick === 0 ? '₹0' : formatCompactCurrency(yMax * tick)}
              </span>
            ))}
          </div>

          <div className="relative flex-1 pb-7">
            <div className="pointer-events-none absolute inset-x-0 bottom-7 top-0 flex flex-col justify-between">
              {gridTicks.map((tick) => (
                <div
                  key={tick}
                  className={`w-full border-t ${
                    tick === 0 ? 'border-subtle' : 'border-dashed border-subtle/50'
                  }`}
                />
              ))}
            </div>

            <div className="relative z-10 grid h-full grid-cols-12 items-end gap-1.5 sm:gap-2.5">
              {forecast.map((bucket, index) => {
                const heightPercent =
                  bucket.total > 0 ? Math.max((bucket.total / yMax) * 100, 4) : 0
                const isHovered = hoveredIndex === index
                const isCurrentMonth = index === 0

                return (
                  <div
                    key={bucket.key}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onFocus={() => setHoveredIndex(index)}
                    onBlur={() => setHoveredIndex(null)}
                    tabIndex={0}
                    aria-label={`${bucket.fullLabel}: ${formatCurrency(bucket.total)} across ${bucket.count} renewals`}
                    className="relative flex h-full flex-col items-center justify-end focus:outline-none"
                  >
                    <div
                      className={`relative z-10 w-full max-w-[30px] rounded-t transition-all duration-150 ${
                        bucket.total === 0
                          ? 'h-[2px] rounded-full bg-base'
                          : isHovered
                            ? 'bg-mint-600'
                            : isCurrentMonth
                              ? 'bg-mint-500'
                              : hoveredIndex !== null
                                ? 'bg-mint-200'
                                : 'bg-mint-300'
                      }`}
                      style={bucket.total > 0 ? { height: `${heightPercent}%` } : undefined}
                    />

                    {isHovered && bucket.count > 0 && (
                      <div
                        className={`pointer-events-none absolute bottom-full z-20 mb-2 w-44 rounded-lg border border-subtle bg-surface-white p-3 text-left shadow-card ${
                          index >= 9 ? 'right-0' : index <= 2 ? 'left-0' : 'left-1/2 -translate-x-1/2'
                        }`}
                      >
                        <p className="text-[11px] font-medium text-ink-secondary">{bucket.fullLabel}</p>
                        <p className="mt-0.5 text-sm font-bold text-ink-primary tabular-nums">
                          {formatCurrency(bucket.total, { whole: true })}
                        </p>
                        <div className="mt-2 space-y-1 border-t border-subtle pt-1.5 text-[11px] text-ink-secondary">
                          {bucket.vendors.slice(0, 3).map((v) => (
                            <div key={v.id} className="flex items-center justify-between gap-2">
                              <span className="truncate">{v.vendor_name}</span>
                              <span className="shrink-0 text-mint-700 tabular-nums">
                                {formatCompactCurrency(v.annual_cost)}
                              </span>
                            </div>
                          ))}
                          {bucket.vendors.length > 3 && (
                            <p className="text-ink-secondary">+{bucket.vendors.length - 3} more</p>
                          )}
                        </div>
                      </div>
                    )}

                    <span
                      className={`absolute -bottom-6 text-[11px] transition-colors ${
                        isHovered ? 'font-semibold text-ink-primary' : 'font-medium text-ink-secondary'
                      }`}
                    >
                      {bucket.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Quiet color key */}
      {maxMonthly > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-subtle pt-3 text-xs text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-mint-500" />
            This month
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-mint-300" />
            Upcoming months
          </span>
        </div>
      )}
    </section>
  )
}

export function StatusDonutChart({ vendors, compactCurrency = false }) {
  const breakdown = useMemo(() => getStatusBreakdown(vendors), [vendors])
  const totalSpend = useMemo(() => breakdown.reduce((sum, item) => sum + item.spend, 0), [breakdown])

  const radius = 64
  const strokeWidth = 16
  const circumference = 2 * Math.PI * radius

  const segments = useMemo(() => {
    if (totalSpend <= 0) return []
    return breakdown
      .filter((item) => item.spend > 0)
      .reduce((acc, item) => {
        const length = (item.spend / totalSpend) * circumference
        const prevEnd = acc.length > 0 ? acc[acc.length - 1].end : 0
        acc.push({ ...item, length, dashOffset: -prevEnd, end: prevEnd + length })
        return acc
      }, [])
  }, [breakdown, totalSpend, circumference])

  return (
    <div className="flex w-full flex-col items-center gap-6 sm:flex-row">
      <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
        <svg viewBox="0 0 168 168" className="h-full w-full -rotate-90" aria-label="Spend by status chart">
          <circle cx="84" cy="84" r={radius} fill="none" stroke="#E5E7EB" strokeWidth={strokeWidth} />
          {totalSpend > 0 &&
            segments.map((seg) => (
              <circle
                key={seg.status}
                cx="84"
                cy="84"
                r={radius}
                fill="none"
                stroke={seg.hex}
                strokeWidth={strokeWidth}
                strokeDasharray={`${Math.max(seg.length - 1.5, 0)} ${circumference}`}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
              />
            ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-medium uppercase tracking-wider text-ink-secondary">Total</span>
          <span className="mt-0.5 text-lg font-bold text-ink-primary tabular-nums">
            {compactCurrency ? formatCompactCurrency(totalSpend) : formatCurrency(totalSpend, { whole: true })}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2">
        {breakdown.map((item) => (
          <div key={item.status} className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.hex }} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink-primary">{item.status}</p>
                <p className="text-xs text-ink-secondary tabular-nums">
                  {item.count} {item.count === 1 ? 'vendor' : 'vendors'}
                </p>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold text-ink-primary tabular-nums">
                {compactCurrency ? formatCompactCurrency(item.spend) : formatCurrency(item.spend, { whole: true })}
              </p>
              <p className="text-xs text-ink-secondary tabular-nums">{item.share.toFixed(0)}%</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
