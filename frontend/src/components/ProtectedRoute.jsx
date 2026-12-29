import Login from '../pages/Login.jsx'
import { useAuth } from '../lib/authContext.js'

function ProtectedRoute({ children }) {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <main className="auth-loading" role="status">
        <span className="spinner" aria-hidden="true" />
        Checking your secure session…
      </main>
    )
  }

  if (!session) return <Login />
  return children
}

export default ProtectedRoute
