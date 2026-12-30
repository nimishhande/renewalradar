const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

const shortDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
})

const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatCurrency(value, options = {}) {
  const amount = Number(value)
  const safe = Number.isFinite(amount) ? amount : 0
  if (options.compact) {
    return formatCompactCurrency(safe)
  }
  return options.whole ? inrWholeFormatter.format(safe) : inrFormatter.format(safe)
}

export function formatCompactCurrency(value) {
  const amount = Number(value)
  const safe = Number.isFinite(amount) ? amount : 0
  const abs = Math.abs(safe)
  const sign = safe < 0 ? '-' : ''

  if (abs >= 1_00_00_000) {
    return `${sign}₹${(abs / 1_00_00_000).toFixed(abs >= 10_00_00_000 ? 1 : 2)}Cr`
  }
  if (abs >= 1_00_000) {
    return `${sign}₹${(abs / 1_00_000).toFixed(abs >= 10_00_000 ? 1 : 2)}L`
  }
  if (abs >= 1_000) {
    return `${sign}₹${(abs / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}K`
  }
  return inrWholeFormatter.format(safe)
}

export function formatDate(value) {
  if (!value) return '—'
  const date = parseLocalDate(value)
  return !date ? '—' : dateFormatter.format(date)
}

export function formatShortDate(value) {
  if (!value) return '—'
  const date = parseLocalDate(value)
  return !date ? '—' : shortDateFormatter.format(date)
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormatter.format(date)
}

export function formatRelativeTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const diffSeconds = Math.round((Date.now() - date.getTime()) / 1000)
  if (diffSeconds < 60) return 'Just now'
  const diffMinutes = Math.round(diffSeconds / 60)
  if (diffMinutes < 60) return `${diffMinutes}m ago`
  const diffHours = Math.round(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.round(diffHours / 24)
  if (diffDays < 30) return `${diffDays}d ago`
  return dateFormatter.format(date)
}

export function parseLocalDate(value) {
  if (!value || typeof value !== 'string') return null
  const normalized = value.length === 10 ? `${value}T00:00:00` : value
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date
}

export function toISODateString(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getDaysUntilRenewal(dateString) {
  const renewal = parseLocalDate(dateString)
  if (!renewal) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  renewal.setHours(0, 0, 0, 0)
  return Math.round((renewal.getTime() - today.getTime()) / 86_400_000)
}

export function getRenewalCountdownLabel(dateString, status) {
  if (status === 'Cancelled') return 'Cancelled'
  const days = getDaysUntilRenewal(dateString)
  if (days === null) return 'No date'
  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  return `In ${days}d`
}

export function formatFieldLabel(key) {
  return String(key)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export function escapeCsvCell(value) {
  const text = value === null || value === undefined ? '' : String(value)
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function exportVendorsToCsv(vendors, filename = 'renewalradar-vendors.csv') {
  if (!vendors.length) return
  const preferredOrder = [
    'id',
    'vendor_name',
    'subscription_name',
    'annual_cost',
    'billing_cycle',
    'renewal_date',
    'renewal_status',
    'notes',
    'created_at',
    'updated_at',
  ]
  const extraKeys = new Set()
  vendors.forEach((vendor) => {
    Object.keys(vendor).forEach((key) => {
      if (!preferredOrder.includes(key)) extraKeys.add(key)
    })
  })
  const headers = [
    ...preferredOrder.filter((key) => vendors.some((vendor) => key in vendor)),
    ...Array.from(extraKeys).sort(),
  ]
  const rows = [
    headers.map(escapeCsvCell).join(','),
    ...vendors.map((vendor) => headers.map((key) => escapeCsvCell(vendor[key])).join(',')),
  ]
  const blob = new Blob([rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
