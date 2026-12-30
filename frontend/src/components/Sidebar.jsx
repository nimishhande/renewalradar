import {
  BrandMark,
  IconAnalytics,
  IconCalendar,
  IconClose,
  IconLogOut,
  IconOverview,
  IconSettings,
  IconVendors,
} from './Icons.jsx'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: IconOverview },
  { id: 'vendors', label: 'Vendors', icon: IconVendors },
  { id: 'calendar', label: 'Renewal Calendar', icon: IconCalendar },
  { id: 'analytics', label: 'Analytics', icon: IconAnalytics },
  { id: 'settings', label: 'Settings', icon: IconSettings },
]

function SidebarContent({
  activeView,
  onNavigate,
  upcomingCount = 0,
  userEmail = '',
  onSignOut,
  onCloseMobile,
  className = '',
}) {
  const handleSelect = (viewId) => {
    onNavigate(viewId)
    if (onCloseMobile) onCloseMobile()
  }

  const userInitials = userEmail
    ? userEmail.split('@')[0].slice(0, 2).toUpperCase()
    : 'RR'

  return (
    <div className={`flex min-h-0 flex-col overflow-hidden rounded-2xl border border-subtle bg-surface-white shadow-card ${className}`}>
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-subtle px-5">
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="flex items-center gap-2.5 text-left"
          aria-label="RenewalRadar home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint-50 text-mint-700">
            <BrandMark className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[17px] font-bold tracking-tight text-ink-primary">
            Renewal<span className="text-mint-700">Radar</span>
          </span>
        </button>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-mint-50 hover:text-ink-primary lg:hidden"
          >
            <IconClose className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      {/* Minimal 5-item navigation */}
      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activeView === item.id

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                active
                  ? 'bg-accent-mint text-ink-primary shadow-sm'
                  : 'text-ink-secondary hover:bg-mint-50 hover:text-ink-primary'
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                  active ? 'text-ink-primary' : 'text-ink-secondary group-hover:text-ink-primary'
                }`}
              />
              <span className="truncate">{item.label}</span>

              {item.id === 'calendar' && upcomingCount > 0 && (
                <span className="ml-auto inline-flex min-w-[20px] items-center justify-center rounded-full bg-accent-mint px-1.5 py-0.5 text-[11px] font-semibold text-ink-primary tabular-nums">
                  {upcomingCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Account footer */}
      <div className="border-t border-subtle p-3">
        <div className="flex items-center gap-2.5 rounded-lg border border-subtle bg-mint-50/60 p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent-mint text-xs font-semibold text-ink-primary">
            {userInitials}
          </div>
          <p className="min-w-0 flex-1 truncate text-xs font-medium text-ink-primary" title={userEmail}>
            {userEmail || 'Workspace'}
          </p>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-secondary transition-colors hover:bg-mint-100 hover:text-ink-primary"
            >
              <IconLogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Sidebar({
  activeView,
  onNavigate,
  upcomingCount,
  userEmail,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      <aside className="hidden lg:block lg:fixed lg:inset-0 lg:z-30 lg:w-64">
        <div className="flex h-full flex-col p-4">
          <SidebarContent
            className="flex-1 min-h-0"
            activeView={activeView}
            onNavigate={onNavigate}
            upcomingCount={upcomingCount}
            userEmail={userEmail}
            onSignOut={onSignOut}
          />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-ink-primary/30 backdrop-blur-[1px] animate-fade-in"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] animate-slide-in-left">
            <SidebarContent
              className="h-full"
              activeView={activeView}
              onNavigate={onNavigate}
              upcomingCount={upcomingCount}
              userEmail={userEmail}
              onSignOut={onSignOut}
              onCloseMobile={onCloseMobile}
            />
          </aside>
        </div>
      )}
    </>
  )
}

export default Sidebar
