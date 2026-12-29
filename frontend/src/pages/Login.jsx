import { useState } from 'react'
import { useAuth } from '../lib/authContext.js'
import { getErrorMessage } from '../lib/errors.js'

function Login() {
  const { signIn, authError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="login-title">
        <a className="brand auth-brand" href="#login" aria-label="RenewalRadar home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 17.5 9.2 12l3.4 3.2L20 7.5" />
              <path d="M14.8 7.5H20v5.2" />
            </svg>
          </span>
          <span className="brand-name">renewal<span>radar</span></span>
        </a>

        <p className="eyebrow">VENDOR SUBSCRIPTION WORKSPACE</p>
        <h1 id="login-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to review vendors and upcoming renewals.</p>

        {(error || authError) && (
          <div className="auth-error" role="alert">{error || authError}</div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoFocus
              placeholder="you@company.com"
            />
          </label>
          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
              placeholder="Enter your password"
            />
          </label>
          <button className="button button-primary login-button" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="login-footnote">Access is provided by your RenewalRadar workspace administrator.</p>
      </section>
    </main>
  )
}

export default Login
