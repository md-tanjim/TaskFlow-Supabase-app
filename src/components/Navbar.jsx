import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { CheckCheck, LoaderCircle, LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { getFriendlyAuthError } from '../utils/authErrors'
import './Navbar.css'

function getInitials(value) {
  const parts = String(value || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase()
}

function Navbar() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [signingOut, setSigningOut] = useState(false)
  const displayName = user?.user_metadata?.full_name
    || user?.user_metadata?.name
    || user?.email?.split('@')[0]
    || 'Account'
  const userEmail = user?.email ?? ''
  const userInitials = getInitials(displayName || userEmail)

  async function handleSignOut() {
    if (signingOut) return

    setSigningOut(true)
    try {
      await signOut()
      toast.success('You have been signed out.')
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Sign out failed:', error)
      toast.error(getFriendlyAuthError(error, "We couldn't sign you out. Please try again."))
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="navbar">
      <Link className="navbar-brand" to="/dashboard" aria-label="Taskflow dashboard">
        <span className="navbar-brand-mark"><CheckCheck size={20} strokeWidth={2.5} /></span>
        <span className="navbar-brand-copy">
          <span className="navbar-brand-name">task<span>flow</span></span>
          <small>PERSONAL WORKSPACE</small>
        </span>
      </Link>

      <div className="navbar-actions">
        <div className="navbar-user">
          <div className="navbar-avatar" title={userEmail || displayName} aria-hidden="true">{userInitials}</div>
          <div className="navbar-user-copy">
            <strong title={displayName}>{displayName}</strong>
            <span title={userEmail}>{userEmail || 'Signed in'}</span>
          </div>
        </div>
        <button
          className="navbar-signout"
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          aria-busy={signingOut}
        >
          {signingOut
            ? <LoaderCircle size={17} className="spin-icon" aria-hidden="true" />
            : <LogOut size={17} aria-hidden="true" />}
          <span>{signingOut ? 'Signing out...' : 'Sign out'}</span>
        </button>
      </div>
    </header>
  )
}

export default Navbar
