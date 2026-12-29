import { LoaderCircle } from 'lucide-react'

function AuthLoadingScreen() {
  return (
    <div className="auth-loading" role="status" aria-live="polite">
      <LoaderCircle size={26} className="spin-icon" aria-hidden="true" />
      <span>Checking your session...</span>
    </div>
  )
}

export default AuthLoadingScreen
