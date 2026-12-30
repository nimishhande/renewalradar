import { useState } from 'react'
import {
  BrandMark,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMail,
} from '../components/Icons.jsx'
import { useAuth } from '../lib/authContext.js'
import { getErrorMessage } from '../lib/errors.js'

function RenewalPreviewCard() {
  return (
    <div className="mx-auto w-full max-w-[390px] rounded-2xl border border-subtle bg-surface-white p-5 text-left text-ink-primary shadow-card">
      <div className="flex items-start justify-between gap-4 rounded-xl bg-surface-white p-4 text-ink-primary border border-subtle">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">Workspace overview</p>
          <p className="mt-2 text-xl font-bold tracking-tight text-ink-primary">Renewals, in focus.</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-secondary">One clear view of subscriptions and upcoming dates.</p>
        </div>
        <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-mint-500 ring-4 ring-mint-500/20" aria-hidden="true" />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-subtle bg-base p-3.5">
          <p className="text-xs font-medium text-ink-secondary">Annual spend</p>
          <p className="mt-1 text-sm font-bold text-ink-primary">At a glance</p>
        </div>
        <div className="rounded-xl border border-subtle bg-base p-3.5">
          <p className="text-xs font-medium text-ink-secondary">Renewal dates</p>
          <p className="mt-1 text-sm font-bold text-ink-primary">Always visible</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-xl border border-mint-200 bg-mint-50 px-3.5 py-3">
        <span className="h-2 w-2 rounded-full bg-mint-600" aria-hidden="true" />
        <p className="text-sm font-semibold text-ink-primary">Stay ahead of every renewal</p>
      </div>
    </div>
  )
}

function Login() {
  const { signIn, authError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
    } catch (signInError) {
      setError(getErrorMessage(signInError, 'Unable to sign in. Check your email and password.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-base lg:grid lg:grid-cols-12">
      {/* Left editorial light hero */}
      <aside className="relative hidden flex-col justify-between bg-base px-12 py-10 text-ink-primary lg:col-span-7 lg:flex xl:px-16 xl:py-12">
        {/* Top brand lockup */}
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-white text-ink-primary">
            <BrandMark className="h-5 w-5" />
          </span>
          <span className="text-[19px] font-bold tracking-tight text-ink-primary">
            Renewal<span className="text-mint-700">Radar</span>
          </span>
        </div>

        {/* Center editorial headline + floating preview card */}
        <div className="mx-auto flex w-full max-w-xl flex-col items-center text-center py-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-subtle bg-surface-white px-3.5 py-1.5 text-xs font-semibold text-ink-secondary shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-mint-500" aria-hidden="true" />
            Vendor &amp; renewal management
          </span>

          <h1 className="mt-6 text-[44px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink-primary xl:text-[54px]">
            Track every contract
            <br />
            before it{' '}
              <span className="font-sans text-[52px] font-bold italic tracking-[-0.03em] text-mint-700 xl:text-[64px]">
              renews.
            </span>
          </h1>

          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-secondary">
            Keep every vendor subscription, annual cost, and renewal date in one clear workspace built for calm finance teams.
          </p>

          <div className="mt-10 w-full">
            <RenewalPreviewCard />
          </div>
        </div>

        {/* Quiet bottom line */}
        <div className="flex items-center justify-between text-xs font-medium text-ink-secondary">
          <span>RenewalRadar Workspace</span>
          <span>Secured with Supabase Auth</span>
        </div>
      </aside>

      {/* Right clean sign-in form */}
      <main className="flex min-h-screen flex-col items-center justify-center bg-base px-6 py-12 lg:col-span-5 lg:px-10">
        <div className="w-full max-w-[390px]">
          {/* Mobile compact light brand header */}
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-white text-ink-primary">
                <BrandMark className="h-5 w-5" />
              </span>
              <span className="text-xl font-semibold tracking-tight text-ink-primary">
                Renewal<span className="text-mint-700">Radar</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-ink-secondary">
              Track every contract before it renews.
            </p>
          </div>

          <section
            className="rounded-2xl border border-subtle bg-surface-white p-7 shadow-sm sm:p-8"
            aria-labelledby="login-title"
          >
            <div>
              <h2
                id="login-title"
                className="text-2xl font-bold tracking-tight text-ink-primary"
              >
                Sign in
              </h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Use your workspace email and password to continue.
              </p>
            </div>

            {(error || authError) && (
              <div
                className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-800"
                role="alert"
              >
                {error || authError}
              </div>
            )}

            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-[13px] font-medium text-ink-primary"
                >
                  Email address
                </label>
                <div className="relative">
                  <IconMail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    autoComplete="username"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    autoFocus
                    placeholder="you@company.com"
                    className="block w-full rounded-lg border border-subtle bg-surface-white py-2.5 pl-10 pr-3.5 text-sm text-ink-primary placeholder:text-ink-secondary transition focus:border-mint-500 focus:outline-none focus:ring-4 focus:ring-mint-500/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-[13px] font-medium text-ink-primary"
                >
                  Password
                </label>
                <div className="relative">
                  <IconLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    minLength={6}
                    placeholder="Enter your password"
                    className="block w-full rounded-lg border border-subtle bg-surface-white py-2.5 pl-10 pr-10 text-sm text-ink-primary placeholder:text-ink-secondary transition focus:border-mint-500 focus:outline-none focus:ring-4 focus:ring-mint-500/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-ink-secondary transition hover:bg-base hover:text-ink-primary"
                  >
                    {showPassword ? (
                      <IconEyeOff className="h-4 w-4" />
                    ) : (
                      <IconEye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent-mint px-4 py-2.5 text-sm font-semibold text-ink-primary shadow-sm transition hover:bg-mint-600 focus:outline-none focus:ring-4 focus:ring-mint-500/20 disabled:opacity-65"
              >
                {submitting && (
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-ink-primary/30 border-t-ink-primary"
                    aria-hidden="true"
                  />
                )}
                {submitting ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-ink-secondary">
              Access is managed by your workspace administrator.
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}

export default Login
