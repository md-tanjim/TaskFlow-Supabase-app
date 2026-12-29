import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  ArrowLeft, ArrowRight, CheckCheck, Eye, EyeOff,
  LoaderCircle, LockKeyhole, Mail, ShieldCheck, Sparkles,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { getFriendlyAuthError } from '../utils/authErrors'
import { validateEmail, validatePassword } from '../utils/validation'
import './Auth.css'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()
  const emailInputRef = useRef(null)
  const passwordInputRef = useRef(null)
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const trimmedEmail = email.trim()
    const nextErrors = {}

    const emailError = validateEmail(trimmedEmail)
    if (emailError) nextErrors.email = emailError

    const passwordError = validatePassword(password)
    if (passwordError) nextErrors.password = passwordError

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      if (nextErrors.email) emailInputRef.current?.focus()
      else passwordInputRef.current?.focus()
      return
    }

    setErrors({})
    setSubmitting(true)

    try {
      await signIn(trimmedEmail, password)
      toast.success('Signed in successfully. Welcome back!')
      const from = location.state?.from
      const destination = from
        ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
        : '/dashboard'
      navigate(destination, { replace: true })
    } catch (error) {
      console.error('Sign in failed:', error)
      toast.error(getFriendlyAuthError(error, "We couldn't sign you in. Please try again."))
    } finally {
      setSubmitting(false)
    }
  }

  function handleForgotPassword() {
    toast.info('Password reset is not available yet. Please contact support if you need help signing in.')
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link className="auth-brand" to="/dashboard" aria-label="Taskflow home">
          <span className="auth-brand-mark"><CheckCheck size={21} strokeWidth={2.5} /></span>
          <span>task<span>flow</span></span>
        </Link>

        <div className="auth-story-content">
          <div className="auth-story-kicker"><Sparkles size={14} /> A LITTLE MORE FOCUS. A LOT MORE FLOW.</div>
          <h1>Make space for<br /><span>meaningful work.</span></h1>
          <p>Bring your tasks together, stay clear on what matters, and make progress one step at a time.</p>

          <div className="auth-preview">
            <div className="auth-preview-top">
              <div><span className="preview-window-dot" /><span className="preview-window-dot" /><span className="preview-window-dot" /></div>
              <span>YOUR DAY, IN FOCUS</span>
            </div>
            <div className="preview-progress">
              <div className="preview-progress-copy"><span>Today's progress</span><strong>2 of 3 done</strong></div>
              <div className="preview-progress-track"><span /></div>
            </div>
            <div className="preview-task preview-task-done">
              <span className="preview-task-check"><CheckCheck size={12} /></span>
              <span>Review project requirements</span>
              <small>DONE</small>
            </div>
            <div className="preview-task preview-task-done">
              <span className="preview-task-check"><CheckCheck size={12} /></span>
              <span>Organize your workspace</span>
              <small>DONE</small>
            </div>
            <div className="preview-task">
              <span className="preview-task-circle" />
              <span>Plan the next milestone</span>
              <small>NEXT</small>
            </div>
          </div>
        </div>

        <div className="auth-story-footer">
          <span><ShieldCheck size={15} /> Your workspace, your pace.</span>
          <span>BUILT FOR BETTER FOCUS</span>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-mobile-brand">
          <span className="auth-brand-mark"><CheckCheck size={20} strokeWidth={2.5} /></span>
          <span>task<span>flow</span></span>
        </div>

        <div className="auth-form-wrap">
          <Link className="auth-back-link" to="/dashboard"><ArrowLeft size={15} /> Back to dashboard</Link>

          <div className="auth-heading">
            <span className="auth-heading-label">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>Enter your details to pick up where you left off.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <div className={'auth-input-wrap' + (errors.email ? ' has-error' : '')}>
                <Mail size={17} aria-hidden="true" />
                <input
                  ref={emailInputRef}
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (errors.email) setErrors((current) => ({ ...current, email: '' }))
                  }}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'login-email-error' : undefined}
                  required
                />
              </div>
              {errors.email && <p id="login-email-error" className="auth-field-error" role="alert">{errors.email}</p>}
            </div>

            <div className="auth-field">
              <div className="auth-label-row">
                <label htmlFor="login-password">Password</label>
                <button className="auth-text-button" type="button" onClick={handleForgotPassword} disabled={submitting}>
                  Forgot password?
                </button>
              </div>
              <div className={'auth-input-wrap' + (errors.password ? ' has-error' : '')}>
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  ref={passwordInputRef}
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    if (errors.password) setErrors((current) => ({ ...current, password: '' }))
                  }}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-password-error' : undefined}
                  required
                />
                <button
                  className="auth-visibility-button"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  disabled={submitting}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <p id="login-password-error" className="auth-field-error" role="alert">{errors.password}</p>}
            </div>

            <button className="auth-submit" type="submit" disabled={submitting} aria-busy={submitting}>
              {submitting ? (
                <>
                  <LoaderCircle size={17} className="spin-icon" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/signup">Create an account</Link>
          </p>
        </div>

        <div className="auth-bottom-note">
          <span>© 2026 Taskflow</span>
          <span>Simple tools. Steady progress.</span>
        </div>
      </section>
    </main>
  )
}

export default Login
