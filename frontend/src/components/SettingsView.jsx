import { exportVendorsToCsv } from '../lib/formatters.js'
import { IconDownload, IconLogOut } from './Icons.jsx'

function SettingsView({
  userEmail,
  vendorCount,
  hasConnectionError,
  vendors,
  preferences,
  onUpdatePreferences,
  onSignOut,
}) {
  return (
    <div className="max-w-3xl space-y-6">
      <section className="overflow-hidden rounded-2xl border border-subtle bg-surface-white shadow-sm">
        <div className="border-b border-subtle px-6 py-4">
          <h2 className="text-[15px] font-semibold text-ink-primary">Display preferences</h2>
          <p className="mt-0.5 text-xs text-ink-secondary">Saved locally in your browser.</p>
        </div>

        <div className="divide-y divide-subtle px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div>
              <p className="text-sm font-semibold text-ink-primary">Upcoming renewal window</p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Days ahead included in the Overview KPI and sidebar count.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-subtle bg-base p-0.5">
              {[30, 60, 90].map((days) => {
                const active = preferences.renewalWindowDays === days
                return (
                  <button
                    key={days}
                    type="button"
                    onClick={() => onUpdatePreferences({ renewalWindowDays: days })}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold tabular-nums transition ${
                      active
                        ? 'bg-accent-mint text-ink-primary shadow-sm'
                        : 'text-ink-secondary hover:text-mint-600'
                    }`}
                  >
                    {days}d
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div>
              <p className="text-sm font-semibold text-ink-primary">Currency format</p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Show exact INR amounts or compact notation (L/Cr).
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-subtle bg-base p-0.5">
              <button
                type="button"
                onClick={() => onUpdatePreferences({ compactCurrency: false })}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  !preferences.compactCurrency
                    ? 'bg-accent-mint text-ink-primary shadow-sm'
                    : 'text-ink-secondary hover:text-mint-600'
                }`}
              >
                Standard
              </button>
              <button
                type="button"
                onClick={() => onUpdatePreferences({ compactCurrency: true })}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  preferences.compactCurrency
                    ? 'bg-accent-mint text-ink-primary shadow-sm'
                    : 'text-ink-secondary hover:text-mint-600'
                }`}
              >
                Compact
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-subtle bg-surface-white shadow-sm">
        <div className="border-b border-subtle px-6 py-4">
          <h2 className="text-[15px] font-semibold text-ink-primary">Account</h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="text-sm font-semibold text-ink-primary">{userEmail || '—'}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-ink-secondary">
              <span
                className={`h-2 w-2 rounded-full ${hasConnectionError ? 'bg-red-500' : 'bg-mint-600'}`}
              />
              {hasConnectionError ? 'Supabase connection issue' : 'Connected to Supabase'}
            </p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 rounded-lg border border-subtle bg-surface-white px-4 py-2 text-xs font-semibold text-ink-primary transition hover:bg-base hover:text-ink-primary"
          >
            <IconLogOut className="h-4 w-4 text-ink-secondary" />
            Sign out
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-subtle bg-surface-white shadow-sm">
        <div className="border-b border-subtle px-6 py-4">
          <h2 className="text-[15px] font-semibold text-ink-primary">Data export</h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
          <p className="text-sm text-ink-secondary tabular-nums">
            {vendorCount} {vendorCount === 1 ? 'vendor record' : 'vendor records'} in shared workspace.
          </p>
          <button
            type="button"
            onClick={() => exportVendorsToCsv(vendors, 'renewalradar-all-vendors.csv')}
            disabled={vendorCount === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-accent-mint px-4 py-2 text-xs font-semibold text-ink-primary transition hover:bg-mint-600 disabled:opacity-65"
          >
            <IconDownload className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </section>
    </div>
  )
}

export default SettingsView
