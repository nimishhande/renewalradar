import { useCallback, useEffect, useMemo, useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import StatCard from '../components/StatCard.jsx'
import VendorForm from '../components/VendorForm.jsx'
import VendorTable from '../components/VendorTable.jsx'
import { useAuth } from '../lib/authContext.js'
import { getErrorMessage } from '../lib/errors.js'
import { formatCurrency } from '../lib/formatters.js'
import { supabase } from '../lib/supabaseClient.js'

function getUpcomingRenewals(vendors) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const lastDay = new Date(today)
  lastDay.setDate(lastDay.getDate() + 30)

  return vendors.filter((vendor) => {
    if (!vendor.renewal_date || vendor.renewal_status === 'Cancelled') return false
    const renewal = new Date(`${vendor.renewal_date}T00:00:00`)
    return renewal >= today && renewal <= lastDay
  }).length
}

function Dashboard() {
  const { session, signOut } = useAuth()
  const [vendors, setVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [notice, setNotice] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editingVendor, setEditingVendor] = useState(null)
  const [activeView, setActiveView] = useState('overview')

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

  const loadVendors = useCallback(async () => {
    try {
      setVendors(await fetchVendors())
      return true
    } catch (error) {
      setPageError(getErrorMessage(error, 'Unable to load vendors from Supabase.'))
      return false
    } finally {
      setLoading(false)
    }
  }, [fetchVendors])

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

  const stats = useMemo(() => ({
    total: vendors.length,
    commitment: vendors.reduce((total, vendor) => total + (Number(vendor.annual_cost) || 0), 0),
    upcoming: getUpcomingRenewals(vendors),
    underReview: vendors.filter((vendor) => vendor.renewal_status === 'Under Review').length,
  }), [vendors])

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
    const { error } = await query
    if (error) throw error

    setLoading(true)
    setPageError('')
    await loadVendors()
    setNotice({
      type: 'success',
      message: editingId ? 'Vendor changes saved.' : 'Vendor added successfully.',
    })
  }

  const deleteVendor = async (vendor) => {
    const confirmed = window.confirm(`Delete ${vendor.vendor_name} and its subscription record? This cannot be undone.`)
    if (!confirmed) return

    setNotice(null)
    setPageError('')
    const { data, error } = await supabase
      .from('vendors')
      .delete()
      .eq('id', vendor.id)
      .select('id')
      .maybeSingle()

    if (error) {
      setPageError(getErrorMessage(error, 'Unable to delete this vendor.'))
      return
    }
    if (!data) {
      setPageError('This vendor could not be deleted. It may no longer exist or your account may not have permission.')
      return
    }

    setLoading(true)
    await loadVendors()
    setNotice({ type: 'success', message: `${vendor.vendor_name} was deleted.` })
  }

  const dismissNotice = () => setNotice(null)

  return (
    <div className="app-shell">
      <Sidebar activeView={activeView} onNavigate={setActiveView} />
      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>{activeView === 'settings' ? 'Settings' : activeView === 'vendors' ? 'Vendors' : 'Overview'}</strong></div>
          <div className="topbar-right">
            <span className={`connection-pill${pageError ? ' connection-error' : ''}`}>
              <span className="connection-dot" /> {pageError ? 'Connection issue' : 'Supabase connected'}
            </span>
            <span className="signed-in-email" title={session?.user?.email ?? ''}>{session?.user?.email}</span>
            <button className="button button-secondary button-small sign-out-button" type="button" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <p className="eyebrow">YOUR SUBSCRIPTION WORKSPACE</p>
              <h1>RenewalRadar</h1>
              <p className="page-subtitle">Manage vendor subscriptions and upcoming renewals.</p>
            </div>
            {activeView !== 'settings' && (
              <button className="button button-primary add-vendor-button" type="button" onClick={openAddForm}>
                <span aria-hidden="true">+</span> Add vendor
              </button>
            )}
          </section>

          {notice && (
            <div className={`notice notice-${notice.type}`} role="status">
              <span>{notice.message}</span>
              <button type="button" aria-label="Dismiss message" onClick={dismissNotice}>×</button>
            </div>
          )}

          {pageError && (
            <div className="error-banner" role="alert">
              <div><strong>Something went wrong.</strong> {pageError}</div>
              <button
                className="button button-secondary button-small"
                type="button"
                onClick={() => {
                  setLoading(true)
                  setPageError('')
                  loadVendors()
                }}
              >Try again</button>
            </div>
          )}

          {activeView === 'settings' ? (
            <section className="panel settings-placeholder">
              <div className="placeholder-icon" aria-hidden="true">⚙</div>
              <p className="eyebrow">COMING LATER</p>
              <h2>Workspace settings</h2>
              <p>Settings will be available here in a future update.</p>
            </section>
          ) : (
            <>
              {activeView === 'overview' && (
                <section className="stats-grid" aria-label="Subscription overview">
                  <StatCard
                    label="Total vendors"
                    value={loading ? '—' : stats.total}
                    detail="Tracked subscriptions"
                    tone="green"
                    icon={<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17 11a4 4 0 0 0 0-8m4 17v-1.5a4 4 0 0 0-3-3.9" /></svg>}
                  />
                  <StatCard
                    label="Annual commitment"
                    value={loading ? '—' : formatCurrency(stats.commitment)}
                    detail="Across all subscriptions"
                    tone="blue"
                    icon={<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.8v18.4M17 7.5c0-1.7-2.2-3-5-3S7 5.8 7 7.5s2.2 3 5 3 5 1.3 5 3-2.2 3-5 3-5-1.3-5-3" /></svg>}
                  />
                  <StatCard
                    label="Upcoming renewals"
                    value={loading ? '—' : stats.upcoming}
                    detail="Due within 30 days"
                    tone="amber"
                    icon={<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M7.5 3v4M16.5 3v4M3.5 10h17m-12 4h3" /></svg>}
                  />
                  <StatCard
                    label="Under review"
                    value={loading ? '—' : stats.underReview}
                    detail="Needs your attention"
                    tone="purple"
                    icon={<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5 21 20H3l9-16.5Z" /><path d="M12 9v4.5m0 3h.01" /></svg>}
                  />
                </section>
              )}

              <VendorTable
                vendors={vendors}
                loading={loading}
                onEdit={openEditForm}
                onDelete={deleteVendor}
              />
            </>
          )}
        </div>
      </main>

      {formOpen && (
        <VendorForm
          key={editingVendor?.id ?? 'new-vendor'}
          vendor={editingVendor}
          onClose={closeForm}
          onSave={saveVendor}
        />
      )}
    </div>
  )
}

export default Dashboard
