import { getStatusMeta } from '../lib/constants.js'

function StatusBadge({ status, size = 'sm' }) {
  const meta = getStatusMeta(status)
  const sizeClass = size === 'xs' ? 'px-2.5 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap leading-snug ${meta.badgeClass} ${sizeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${meta.dotClass}`} aria-hidden="true" />
      {meta.label}
    </span>
  )
}

export default StatusBadge
