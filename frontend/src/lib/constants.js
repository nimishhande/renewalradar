import { getDaysUntilRenewal } from './formatters.js'

export const BILLING_CYCLES = ['Monthly', 'Quarterly', 'Annual']
export const RENEWAL_STATUSES = ['Active', 'Under Review', 'Renewed', 'Cancelled']

// Light sage/white palette with amber and red reserved for status meaning.
// Badge classes are tuned for white surfaces (soft tinted pill on light card).
export const STATUS_META = {
  Active: {
    label: 'Active',
    badgeClass: 'bg-mint-50 text-mint-800 border-mint-200',
    dotClass: 'bg-mint-500',
    hex: '#1FAE96',
    calendarPill: 'bg-mint-50 text-mint-800 border-l-mint-500 hover:bg-mint-100',
  },
  'Under Review': {
    label: 'Under Review',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    hex: '#D97706',
    calendarPill: 'bg-amber-50 text-amber-800 border-l-amber-500 hover:bg-amber-100',
  },
  Renewed: {
    label: 'Renewed',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    dotClass: 'bg-sky-500',
    hex: '#0284C7',
    calendarPill: 'bg-sky-50 text-sky-900 border-l-sky-500 hover:bg-sky-100',
  },
  Cancelled: {
    label: 'Cancelled',
    badgeClass: 'bg-red-50 text-red-800 border-red-200',
    dotClass: 'bg-red-500',
    hex: '#DC2626',
    calendarPill: 'bg-red-50 text-red-800 border-l-red-500 hover:bg-red-100',
  },
}

export function getStatusMeta(status) {
  return STATUS_META[status] || STATUS_META.Active
}

export const CYCLE_COLORS = {
  Annual: '#1FAE96',
  Quarterly: '#0EA5E9',
  Monthly: '#F59E0B',
}

export function getVendorAvatarPalette() {
  return 'bg-mint-50 text-mint-800 border-mint-200'
}

export function getVendorInitials(name = '') {
  const cleaned = String(name).trim()
  if (!cleaned) return '?'
  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return cleaned.slice(0, 2).toUpperCase()
}

export function computeMetrics(vendors, renewalWindowDays = 30) {
  const activeRecords = vendors.filter((v) => v.renewal_status !== 'Cancelled')
  const totalAnnualSpend = activeRecords.reduce((sum, v) => sum + (Number(v.annual_cost) || 0), 0)
  const allRecordsAnnualSpend = vendors.reduce((sum, v) => sum + (Number(v.annual_cost) || 0), 0)
  const monthlyEquivalentSpend = totalAnnualSpend / 12

  const activeCount = vendors.filter((v) => v.renewal_status === 'Active').length
  const renewedCount = vendors.filter((v) => v.renewal_status === 'Renewed').length
  const underReviewCount = vendors.filter((v) => v.renewal_status === 'Under Review').length
  const cancelledCount = vendors.filter((v) => v.renewal_status === 'Cancelled').length
  const liveSubscriptionsCount = activeCount + renewedCount + underReviewCount

  const upcomingRenewals = activeRecords
    .map((vendor) => ({
      ...vendor,
      daysUntil: getDaysUntilRenewal(vendor.renewal_date),
    }))
    .filter((vendor) => vendor.daysUntil !== null && vendor.daysUntil >= 0 && vendor.daysUntil <= renewalWindowDays)
    .sort((a, b) => a.daysUntil - b.daysUntil)

  const upcomingRenewalSpend = upcomingRenewals.reduce((sum, v) => sum + (Number(v.annual_cost) || 0), 0)

  const overdueRenewals = activeRecords
    .map((vendor) => ({
      ...vendor,
      daysUntil: getDaysUntilRenewal(vendor.renewal_date),
    }))
    .filter((vendor) => vendor.daysUntil !== null && vendor.daysUntil < 0)
    .sort((a, b) => a.daysUntil - b.daysUntil)

  const next90DaysSpend = activeRecords
    .filter((vendor) => {
      const days = getDaysUntilRenewal(vendor.renewal_date)
      return days !== null && days >= 0 && days <= 90
    })
    .reduce((sum, v) => sum + (Number(v.annual_cost) || 0), 0)

  const averageAnnualCost = activeRecords.length > 0 ? totalAnnualSpend / activeRecords.length : 0

  const topVendor = activeRecords.reduce((best, vendor) => {
    if (!best) return vendor
    return (Number(vendor.annual_cost) || 0) > (Number(best.annual_cost) || 0) ? vendor : best
  }, null)

  return {
    totalVendors: vendors.length,
    liveSubscriptionsCount,
    activeCount,
    renewedCount,
    underReviewCount,
    cancelledCount,
    totalAnnualSpend,
    allRecordsAnnualSpend,
    monthlyEquivalentSpend,
    upcomingRenewals,
    upcomingRenewalSpend,
    overdueRenewals,
    next90DaysSpend,
    averageAnnualCost,
    topVendor,
  }
}

export function getStatusBreakdown(vendors) {
  const totalSpend = vendors.reduce((sum, v) => sum + (Number(v.annual_cost) || 0), 0)
  return RENEWAL_STATUSES.map((status) => {
    const items = vendors.filter((v) => (v.renewal_status || 'Active') === status)
    const spend = items.reduce((sum, v) => sum + (Number(v.annual_cost) || 0), 0)
    return {
      status,
      count: items.length,
      spend,
      share: totalSpend > 0 ? (spend / totalSpend) * 100 : 0,
      ...STATUS_META[status],
    }
  })
}

export function getBillingCycleBreakdown(vendors) {
  const activeRecords = vendors.filter((v) => v.renewal_status !== 'Cancelled')
  const totalSpend = activeRecords.reduce((sum, v) => sum + (Number(v.annual_cost) || 0), 0)
  return BILLING_CYCLES.map((cycle) => {
    const items = activeRecords.filter((v) => (v.billing_cycle || 'Annual') === cycle)
    const spend = items.reduce((sum, v) => sum + (Number(v.annual_cost) || 0), 0)
    return {
      cycle,
      count: items.length,
      spend,
      share: totalSpend > 0 ? (spend / totalSpend) * 100 : 0,
      color: CYCLE_COLORS[cycle] || '#7787A0',
    }
  })
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function getMonthlyRenewalForecast(vendors) {
  const today = new Date()
  const startYear = today.getFullYear()
  const startMonth = today.getMonth()

  const buckets = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(startYear, startMonth + index, 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    return {
      key,
      year: date.getFullYear(),
      month: date.getMonth(),
      label: MONTH_SHORT[date.getMonth()],
      fullLabel: `${MONTH_SHORT[date.getMonth()]} ${date.getFullYear()}`,
      total: 0,
      count: 0,
      byStatus: {
        Active: 0,
        'Under Review': 0,
        Renewed: 0,
      },
      vendors: [],
    }
  })

  const bucketMap = new Map(buckets.map((bucket) => [bucket.key, bucket]))

  vendors.forEach((vendor) => {
    if (!vendor.renewal_date || vendor.renewal_status === 'Cancelled') return
    const key = vendor.renewal_date.slice(0, 7)
    const bucket = bucketMap.get(key)
    if (!bucket) return
    const cost = Number(vendor.annual_cost) || 0
    bucket.total += cost
    bucket.count += 1
    const status = vendor.renewal_status || 'Active'
    if (status in bucket.byStatus) {
      bucket.byStatus[status] += cost
    } else {
      bucket.byStatus.Active += cost
    }
    bucket.vendors.push(vendor)
  })

  return buckets
}
