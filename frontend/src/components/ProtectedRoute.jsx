import Login from '../pages/Login.jsx'
import { useAuth } from '../lib/authContext.js'

function ProtectedRoute({ children }) {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <main
        className="flex min-h-screen flex-col items-center justify-center gap-3 bg-base text-ink-secondary"
        role="status"
      >
        <div
          className="h-7 w-7 animate-spin rounded-full border-2 border-subtle border-t-accent-mint"
          aria-hidden="true"
        />
        <p className="text-sm font-medium">Checking your session…</p>
      </main>
    )
  }

  if (!session) return <Login />
  return children
}

export default ProtectedRoute
