function SvgIcon({ children, className = 'w-5 h-5', strokeWidth = 1.75 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function BrandMark({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 20a8 8 0 1 0-8-8" />
      <path d="M12 16a4 4 0 1 0-4-4" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <path d="m12 12 6-6" />
    </svg>
  )
}

export function IconOverview(props) {
  return (
    <SvgIcon {...props}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="4.5" rx="1.5" />
      <rect x="14" y="10.5" width="7" height="10.5" rx="1.5" />
      <rect x="3" y="13" width="7" height="8" rx="1.5" />
    </SvgIcon>
  )
}

export function IconVendors(props) {
  return (
    <SvgIcon {...props}>
      <path d="M3.5 21h17" />
      <path d="M5 21V7a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 15 7v14" />
      <path d="M15 11h3a1.5 1.5 0 0 1 1.5 1.5V21" />
      <path d="M8.5 9.5h3M8.5 13h3M8.5 16.5h3" />
    </SvgIcon>
  )
}

export function IconSubscriptions(props) {
  return (
    <SvgIcon {...props}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M2.5 10h19" />
      <path d="M6.5 15h4" />
    </SvgIcon>
  )
}

export function IconCalendar(props) {
  return (
    <SvgIcon {...props}>
      <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
      <path d="M8 2.5v4M16 2.5v4M3 9.5h18" />
      <path d="M8 14h2m4 0h2m-8 3.5h2" />
    </SvgIcon>
  )
}

export function IconAnalytics(props) {
  return (
    <SvgIcon {...props}>
      <path d="M4 19.5h16" />
      <path d="M6.5 16.5v-5" />
      <path d="M12 16.5v-10" />
      <path d="M17.5 16.5v-7.5" />
    </SvgIcon>
  )
}

export function IconSettings(props) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.42 1.09H21a2 2 0 1 1 0 4h-.09c-.65.07-1.16.49-1.51 1.09Z" />
    </SvgIcon>
  )
}

export function IconPlus(props) {
  return (
    <SvgIcon {...props}>
      <path d="M12 5v14M5 12h14" />
    </SvgIcon>
  )
}

export function IconSearch(props) {
  return (
    <SvgIcon {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </SvgIcon>
  )
}

export function IconEdit(props) {
  return (
    <SvgIcon {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </SvgIcon>
  )
}

export function IconTrash(props) {
  return (
    <SvgIcon {...props}>
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M10 11v6M14 11v6" />
    </SvgIcon>
  )
}

export function IconClose(props) {
  return (
    <SvgIcon {...props}>
      <path d="m18 6-12 12M6 6l12 12" />
    </SvgIcon>
  )
}

export function IconMenu(props) {
  return (
    <SvgIcon {...props}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </SvgIcon>
  )
}

export function IconChevronLeft(props) {
  return (
    <SvgIcon {...props}>
      <path d="m15 18-6-6 6-6" />
    </SvgIcon>
  )
}

export function IconChevronRight(props) {
  return (
    <SvgIcon {...props}>
      <path d="m9 18 6-6-6-6" />
    </SvgIcon>
  )
}

export function IconChevronDown(props) {
  return (
    <SvgIcon {...props}>
      <path d="m6 9 6 6 6-6" />
    </SvgIcon>
  )
}

export function IconArrowUpDown(props) {
  return (
    <SvgIcon {...props}>
      <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
    </SvgIcon>
  )
}

export function IconArrowUp(props) {
  return (
    <SvgIcon {...props}>
      <path d="M12 19V5m0 0-6 6m6-6 6 6" />
    </SvgIcon>
  )
}

export function IconArrowDown(props) {
  return (
    <SvgIcon {...props}>
      <path d="M12 5v14m0 0 6-6m-6 6-6-6" />
    </SvgIcon>
  )
}

export function IconDownload(props) {
  return (
    <SvgIcon {...props}>
      <path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5" />
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </SvgIcon>
  )
}

export function IconRefresh(props) {
  return (
    <SvgIcon {...props}>
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </SvgIcon>
  )
}

export function IconClock(props) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </SvgIcon>
  )
}

export function IconAlertTriangle(props) {
  return (
    <SvgIcon {...props}>
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </SvgIcon>
  )
}

export function IconCheckCircle(props) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </SvgIcon>
  )
}

export function IconLogOut(props) {
  return (
    <SvgIcon {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </SvgIcon>
  )
}

export function IconWallet(props) {
  return (
    <SvgIcon {...props}>
      <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
    </SvgIcon>
  )
}

export function IconTrendingUp(props) {
  return (
    <SvgIcon {...props}>
      <path d="m22 7-8.5 8.5-5-5L2 17" />
      <path d="M16 7h6v6" />
    </SvgIcon>
  )
}

export function IconGrid(props) {
  return (
    <SvgIcon {...props}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </SvgIcon>
  )
}

export function IconList(props) {
  return (
    <SvgIcon {...props}>
      <path d="M8 6h13M8 12h13M8 18h13" />
      <circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" />
      <circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" />
    </SvgIcon>
  )
}

export function IconShield(props) {
  return (
    <SvgIcon {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </SvgIcon>
  )
}

export function IconDatabase(props) {
  return (
    <SvgIcon {...props}>
      <ellipse cx="12" cy="5" rx="8.5" ry="3" />
      <path d="M3.5 5v14c0 1.66 3.8 3 8.5 3s8.5-1.34 8.5-3V5" />
      <path d="M3.5 12c0 1.66 3.8 3 8.5 3s8.5-1.34 8.5-3" />
    </SvgIcon>
  )
}

export function IconEye(props) {
  return (
    <SvgIcon {...props}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </SvgIcon>
  )
}

export function IconEyeOff(props) {
  return (
    <SvgIcon {...props}>
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </SvgIcon>
  )
}

export function IconLock(props) {
  return (
    <SvgIcon {...props}>
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </SvgIcon>
  )
}

export function IconMail(props) {
  return (
    <SvgIcon {...props}>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </SvgIcon>
  )
}

export function IconActivity(props) {
  return (
    <SvgIcon {...props}>
      <path d="M22 12h-4l-3 8L9 4l-3 8H2" />
    </SvgIcon>
  )
}

export function IconSliders(props) {
  return (
    <SvgIcon {...props}>
      <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />
    </SvgIcon>
  )
}

export function IconCopy(props) {
  return (
    <SvgIcon {...props}>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </SvgIcon>
  )
}

export function IconCheck(props) {
  return (
    <SvgIcon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </SvgIcon>
  )
}

export function IconArrowRight(props) {
  return (
    <SvgIcon {...props}>
      <path d="M5 12h14m0 0-6-6m6 6-6 6" />
    </SvgIcon>
  )
}
