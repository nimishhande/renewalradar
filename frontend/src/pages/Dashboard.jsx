import { useCallback, useEffect, useMemo, useState } from 'react'
import AnalyticsView from '../components/AnalyticsView.jsx'
import CalendarView from '../components/CalendarView.jsx'
import ConfirmDeleteModal from '../components/ConfirmDeleteModal.jsx'
import {
  IconCheckCircle,
  IconClose,
  IconDownload,
  IconMenu,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconSliders,
} from '../components/Icons.jsx'
import OverviewView from '../components/OverviewView.jsx'
import SettingsView from '../components/SettingsView.jsx'
import Sidebar from '../components/Sidebar.jsx'
import VendorDetailDrawer from '../components/VendorDetailDrawer.jsx'
import VendorForm from '../components/VendorForm.jsx'
import VendorTable from '../components/VendorTable.jsx'
import { useAuth } from '../lib/authContext.js'
import { computeMetrics } from '../lib/constants.js'
import { getErrorMessage } from '../lib/errors.js'
import { supabase } from '../lib/supabaseClient.js'

const PREFERENCES_KEY = 'renewalradar_ui_preferences_v1'
const DEFAULT_PREFERENCES = {
  renewalWindowDays: 30,
  compactCurrency: false,
}

const VIEW_META = {
  overview: {
    label: 'Overview',
    title: 'Overview',
    subtitle: 'Annual spend and upcoming renewals at a glance.',
  },
  vendors: {
    label: 'Vendors',
    title: 'Vendors',
    subtitle: 'Manage subscriptions, renewal dates, and contract costs.',
  },
  calendar: {
    label: 'Renewal Calendar',
    title: 'Renewal Calendar',
    subtitle: 'View scheduled and past-due renewals by month.',
  },
  analytics: {
    label: 'Analytics',
    title: 'Analytics',
    subtitle: 'Understand spend by status, billing cycle, and top vendors.',
  },
  settings: {
    label: 'Settings',
    title: 'Settings',
    subtitle: 'Display preferences, account access, and data export.',
  },
}

function loadPreferences() {
  try {
    const raw = window.localStorage.getItem(PREFERENCES_KEY)
    if (!raw) return DEFAULT_PREFERENCES
    const parsed = JSON.parse(raw)
    return {
      renewalWindowDays: [30, 60, 90].includes(parsed.renewalWindowDays)
        ? parsed.renewalWindowDays
        : 30,
      compactCurrency: Boolean(parsed.compactCurrency),
    }
  } catch {
    return DEFAULT_PREFERENCES
  }
}

function Dashboard() {
  const { session, signOut } = useAuth()
  const [vendors, setVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [pageError, setPageError] = useState('')
  const [notice, setNotice] = useState(null)
  const [activeView, setActiveView] = useState('overview')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editingVendor, setEditingVendor] = useState(null)
  const [selectedVendorId, setSelectedVendorId] = useState(null)
  const [deletingVendor, setDeletingVendor] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const [preferences, setPreferences] = useState(loadPreferences)
  const [sessionActivity, setSessionActivity] = useState([])

  const updatePreferences = useCallback((patch) => {
    setPreferences((current) => {
      const next = { ...current, ...patch }
      try {
        window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }, [])

  const recordSessionActivity = useCallback((type, vendorName, subtitle, vendorId = null) => {
    setSessionActivity((current) => [
      {
        id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        vendorId,
        type,
        title:
          type === 'deleted'
            ? `${vendorName} deleted`
            : type === 'updated'
              ? `${vendorName} updated`
              : `${vendorName} added`,
        subtitle,
        timestamp: new Date().toISOString(),
      },
      ...current.slice(0, 14),
    ])
  }, [])

  const handleSignOut = async () => {
    setPageError('')
    try {
      await signOut()
    } catch (error) {
      setPageError(getErrorMessage(error, 'Unable to sign out. Please try again.'))
    }
  }

  const fetchVendors = useCallback(async () => {
    const { data, error } = await supabase
      .from('vendors')
      .select('*')
      .order('renewal_date', { ascending: true })

    if (error) throw error
    return data ?? []
  }, [])

  const loadVendors = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      try {
        const data = await fetchVendors()
        setVendors(data)
        setPageError('')
        return data
      } catch (error) {
        setPageError(getErrorMessage(error, 'Unable to load vendors from Supabase.'))
        return null
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [fetchVendors],
  )

  useEffect(() => {
    let active = true
    fetchVendors()
      .then((data) => {
        if (active) setVendors(data)
      })
      .catch((error) => {
        if (active) setPageError(getErrorMessage(error, 'Unable to load vendors from Supabase.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [fetchVendors])

  const metrics = useMemo(
    () => computeMetrics(vendors, preferences.renewalWindowDays),
    [vendors, preferences.renewalWindowDays],
  )

  const selectedVendor = useMemo(
    () => (selectedVendorId ? vendors.find((v) => v.id === selectedVendorId) || null : null),
    [vendors, selectedVendorId],
  )

  const hydratedSessionActivity = useMemo(
    () =>
      sessionActivity.map((item) => ({
        ...item,
        vendor: item.vendorId ? vendors.find((v) => v.id === item.vendorId) || null : null,
      })),
    [sessionActivity, vendors],
  )

  const openAddForm = () => {
    setEditingVendor(null)
    setFormOpen(true)
  }

  const openEditForm = (vendor) => {
    setEditingVendor(vendor)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingVendor(null)
  }

  const saveVendor = async (payload) => {
    const editingId = editingVendor?.id
    const query = editingId
      ? supabase.from('vendors').update(payload).eq('id', editingId).select('id').single()
      : supabase.from('vendors').insert(payload).select('id').single()

    const { data, error } = await query
    if (error) throw error

    setPageError('')
    await loadVendors({ silent: true })

    recordSessionActivity(
      editingId ? 'updated' : 'created',
      payload.vendor_name,
      `${payload.subscription_name} · ${payload.renewal_status}`,
      data?.id || editingId || null,
    )

    setNotice({
      type: 'success',
      message: editingId
        ? `Saved changes to ${payload.vendor_name}.`
        : `${payload.vendor_name} added.`,
    })
  }

  const requestDeleteVendor = (vendor) => {
    setDeletingVendor(vendor)
  }

  const confirmDeleteVendor = async (vendor) => {
    if (!vendor) return
    setIsDeleting(true)
    setNotice(null)
    setPageError('')

    try {
      const { data, error } = await supabase
        .from('vendors')
        .delete()
        .eq('id', vendor.id)
        .select('id')
        .maybeSingle()

      if (error) {
        setPageError(getErrorMessage(error, 'Unable to delete this vendor.'))
        setDeletingVendor(null)
        return
      }
      if (!data) {
        setPageError('This vendor could not be deleted. It may no longer exist or your account may not have permission.')
        setDeletingVendor(null)
        return
      }

      if (selectedVendorId === vendor.id) {
        setSelectedVendorId(null)
      }
      setDeletingVendor(null)

      await loadVendors({ silent: true })
      recordSessionActivity(
        'deleted',
        vendor.vendor_name,
        `${vendor.subscription_name || 'Subscription'} removed`,
        null,
      )
      setNotice({ type: 'success', message: `${vendor.vendor_name} deleted.` })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSelectVendor = (vendor) => {
    if (!vendor?.id) return
    setSelectedVendorId(vendor.id)
  }

  const currentView = VIEW_META[activeView] || VIEW_META.overview
  const userEmail = session?.user?.email ?? ''
  const userInitials = userEmail
    ? userEmail.split('@')[0].slice(0, 2).toUpperCase()
    : 'RR'

  return (
    <div className="min-h-screen bg-base text-ink-primary">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        upcomingCount={metrics.upcomingRenewals.length}
        userEmail={userEmail}
        onSignOut={handleSignOut}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-72">
        {/* Clean minimal top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-subtle bg-surface-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-subtle bg-surface-white text-ink-secondary transition hover:bg-base hover:text-ink-primary lg:hidden"
            >
              <IconMenu className="h-4.5 w-4.5" />
            </button>

            <span className="truncate text-[15px] font-semibold text-ink-primary">
              {currentView.label}
            </span>
          </div>

          <div className="flex flex-1 items-center justify-center px-4">
            <label className="relative hidden w-full max-w-md sm:block">
              <span className="sr-only">Search</span>
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
              <input
                type="search"
                placeholder="Search vendors or plans…"
                className="w-full rounded-xl border border-subtle bg-gray-100 py-2 pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-secondary transition focus:border-accent-mint focus:bg-surface-white focus:outline-none focus:ring-4 focus:ring-accent-mint/15"
              />
            </label>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {pageError && (
              <span className="hidden items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                Connection issue
              </span>
            )}

            <button
              type="button"
              onClick={() => loadVendors({ silent: true })}
              disabled={refreshing || loading}
              title="Refresh data"
              aria-label="Refresh vendor records"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-subtle bg-surface-white text-ink-secondary transition hover:bg-base hover:text-ink-primary disabled:opacity-50"
            >
              <IconRefresh className={`h-4 w-4 ${refreshing ? 'animate-spin text-mint-600' : ''}`} />
            </button>

            <button
              type="button"
              title="Filter"
              aria-label="Filter vendors"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-subtle bg-surface-white text-ink-secondary transition hover:bg-base hover:text-ink-primary"
            >
              <IconSliders className="h-4 w-4" />
            </button>

            <button
              type="button"
              title="Export"
              aria-label="Export vendors"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-subtle bg-surface-white text-ink-secondary transition hover:bg-base hover:text-ink-primary"
            >
              <IconDownload className="h-4 w-4" />
            </button>

            {activeView !== 'settings' && (
              <button
                type="button"
                onClick={openAddForm}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent-mint px-3.5 py-2 text-xs font-semibold text-ink-primary shadow-sm transition hover:bg-mint-600"
              >
                <IconPlus className="h-3.5 w-3.5" />
                <span>Add vendor</span>
              </button>
            )}

            <div className="ml-1 flex items-center gap-2 pl-1">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-mint text-xs font-semibold text-ink-primary">
                {userInitials}
              </span>
              <span className="hidden min-w-0 lg:block">
                <span className="block truncate text-[13px] font-medium leading-tight text-ink-primary">
                  {userEmail || 'Workspace'}
                </span>
                <span className="block truncate text-[11px] leading-tight text-ink-secondary">
                  Workspace admin
                </span>
              </span>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          <div className="mb-5">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">
              {currentView.title}
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">{currentView.subtitle}</p>
          </div>

          {notice && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-mint-300 bg-mint-100 px-4 py-3 text-sm text-ink-primary animate-fade-in"
            >
              <div className="flex items-center gap-2.5">
                <IconCheckCircle className="h-4.5 w-4.5 shrink-0 text-mint-700" />
                <span className="font-medium">{notice.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss notification"
                className="flex h-7 w-7 items-center justify-center rounded-md text-ink-secondary transition hover:bg-mint-100 hover:text-ink-primary"
              >
                <IconClose className="h-4 w-4" />
              </button>
            </div>
          )}

          {pageError && (
            <div
              role="alert"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800"
            >
              <p>
                <strong className="font-semibold">Error:</strong> {pageError}
              </p>
              <button
                type="button"
                onClick={() => loadVendors()}
                className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
              >
                Retry
              </button>
            </div>
          )}

          {activeView === 'overview' && (
            <OverviewView
              vendors={vendors}
              metrics={metrics}
              loading={loading}
              renewalWindowDays={preferences.renewalWindowDays}
              compactCurrency={preferences.compactCurrency}
              sessionActivity={hydratedSessionActivity}
              onSelectVendor={handleSelectVendor}
              onNavigate={setActiveView}
              onAddVendor={openAddForm}
            />
          )}

          {activeView === 'vendors' && (
            <VendorTable
              vendors={vendors}
              loading={loading}
              compactCurrency={preferences.compactCurrency}
              onSelectVendor={handleSelectVendor}
              onAdd={openAddForm}
              onEdit={openEditForm}
              onDelete={requestDeleteVendor}
            />
          )}

          {activeView === 'calendar' && (
            <CalendarView
              vendors={vendors}
              compactCurrency={preferences.compactCurrency}
              onSelectVendor={handleSelectVendor}
            />
          )}

          {activeView === 'analytics' && (
            <AnalyticsView
              vendors={vendors}
              metrics={metrics}
              loading={loading}
              compactCurrency={preferences.compactCurrency}
              onSelectVendor={handleSelectVendor}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              userEmail={userEmail}
              vendorCount={vendors.length}
              hasConnectionError={Boolean(pageError)}
              vendors={vendors}
              preferences={preferences}
              onUpdatePreferences={updatePreferences}
              onSignOut={handleSignOut}
            />
          )}
        </main>
      </div>

      {selectedVendor && (
        <VendorDetailDrawer
          vendor={selectedVendor}
          onClose={() => setSelectedVendorId(null)}
          onEdit={openEditForm}
          onDelete={requestDeleteVendor}
        />
      )}

      {formOpen && (
        <VendorForm
          key={editingVendor?.id ?? 'new-vendor'}
          vendor={editingVendor}
          onClose={closeForm}
          onSave={saveVendor}
        />
      )}

      {deletingVendor && (
        <ConfirmDeleteModal
          vendor={deletingVendor}
          deleting={isDeleting}
          onCancel={() => !isDeleting && setDeletingVendor(null)}
          onConfirm={confirmDeleteVendor}
        />
      )}
    </div>
  )
}

export default Dashboard
