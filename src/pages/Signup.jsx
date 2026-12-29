import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  ArrowLeft, ArrowRight, Check, CheckCheck, Eye, EyeOff,
  LoaderCircle, LockKeyhole, Mail, ShieldCheck, Sparkles, UserRound,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { getFriendlyAuthError } from '../utils/authErrors'
import { MIN_PASSWORD_LENGTH, validateEmail, validatePassword } from '../utils/validation'
import './Auth.css'

function Signup() {
  const navigate = useNavigate()
  const { signUp } = useAuth()
  const nameInputRef = useRef(null)
  const emailInputRef = useRef(null)
  const passwordInputRef = useRef(null)
  const confirmPasswordInputRef = useRef(null)
  const termsInputRef = useRef(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  function clearError(field) {
    setErrors((current) => {
      if (!current[field]) return current
      return { ...current, [field]: '' }
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const nextErrors = {}

    if (!trimmedName) nextErrors.name = 'Enter your full name.'

    const emailError = validateEmail(trimmedEmail)
    if (emailError) nextErrors.email = emailError

    const passwordError = validatePassword(password)
    if (passwordError) nextErrors.password = passwordError

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password.'
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Your passwords do not match. Please check them and try again.'
    }

    if (!acceptedTerms) nextErrors.terms = 'You must agree to the terms to create an account.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      if (nextErrors.name) nameInputRef.current?.focus()
      else if (nextErrors.email) emailInputRef.current?.focus()
      else if (nextErrors.password) passwordInputRef.current?.focus()
      else if (nextErrors.confirmPassword) confirmPasswordInputRef.current?.focus()
      else termsInputRef.current?.focus()
      return
    }

    setErrors({})
    setSubmitting(true)

    try {
      const data = await signUp({ name: trimmedName, email: trimmedEmail, password })

      if (!data?.user) {
        toast.error("We couldn't create your account. Please try again.")
        return
      }

      if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        toast.error('An account with this email address already exists. Try signing in instead.')
        return
      }

      if (data.session) {
        toast.success('Account created. Welcome to Taskflow!')
        navigate('/dashboard', { replace: true })
        return
      }

      toast.success('Account created! Check your inbox to confirm your email, then sign in.')
      navigate('/login', { replace: true, state: { email: trimmedEmail } })
    } catch (error) {
      console.error('Sign up failed:', error)
      toast.error(getFriendlyAuthError(error, "We couldn't create your account. Please try again."))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link className="auth-brand" to="/dashboard" aria-label="Taskflow home">
          <span className="auth-brand-mark"><CheckCheck size={21} strokeWidth={2.5} /></span>
          <span>task<span>flow</span></span>
        </Link>

        <div className="auth-story-content">
          <div className="auth-story-kicker"><Sparkles size={14} /> A FRESH START, A CLEARER MIND.</div>
          <h1>Good things happen<br /><span>when you find your flow.</span></h1>
          <p>Create a space for the work that matters. Keep your priorities clear and build momentum at your own pace.</p>

          <div className="auth-preview">
            <div className="auth-preview-top">
              <div><span className="preview-window-dot" /><span className="preview-window-dot" /><span className="preview-window-dot" /></div>
              <span>A BETTER WAY TO PLAN</span>
            </div>
            <div className="preview-progress">
              <div className="preview-progress-copy"><span>Your week, organized</span><strong>One step at a time</strong></div>
              <div className="preview-progress-track"><span /></div>
            </div>
            <div className="preview-task preview-task-done">
              <span className="preview-task-check"><Check size={12} /></span>
              <span>Set up your workspace</span>
              <small>READY</small>
            </div>
            <div className="preview-task">
              <span className="preview-task-circle" />
              <span>Add your first task</span>
              <small>UP NEXT</small>
            </div>
            <div className="preview-task">
              <span className="preview-task-circle" />
              <span>Make room for progress</span>
              <small>YOUR PACE</small>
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

        <div className="auth-form-wrap auth-form-wrap-signup">
          <Link className="auth-back-link" to="/dashboard"><ArrowLeft size={15} /> Back to dashboard</Link>

          <div className="auth-heading">
            <span className="auth-heading-label">GET STARTED</span>
            <h2>Create your account</h2>
            <p>Join Taskflow and bring a little more focus to your day.</p>
          </div>

          <form className="auth-form auth-form-signup" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="signup-name">Full name</label>
              <div className={'auth-input-wrap' + (errors.name ? ' has-error' : '')}>
                <UserRound size={17} aria-hidden="true" />
                <input
                  ref={nameInputRef}
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your full name"
                  maxLength={80}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    clearError('name')
                  }}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'signup-name-error' : undefined}
                  required
                />
              </div>
              {errors.name && <p id="signup-name-error" className="auth-field-error" role="alert">{errors.name}</p>}
            </div>

            <div className="auth-field">
              <label htmlFor="signup-email">Email address</label>
              <div className={'auth-input-wrap' + (errors.email ? ' has-error' : '')}>
                <Mail size={17} aria-hidden="true" />
                <input
                  ref={emailInputRef}
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    clearError('email')
                  }}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'signup-email-error' : undefined}
                  required
                />
              </div>
              {errors.email && <p id="signup-email-error" className="auth-field-error" role="alert">{errors.email}</p>}
            </div>

            <div className="auth-field">
              <label htmlFor="signup-password">Password</label>
              <div className={'auth-input-wrap' + (errors.password ? ' has-error' : '')}>
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  ref={passwordInputRef}
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  minLength={MIN_PASSWORD_LENGTH}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    clearError('password')
                    if (errors.confirmPassword) clearError('confirmPassword')
                  }}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'signup-password-hint signup-password-error' : 'signup-password-hint'}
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
              <span id="signup-password-hint" className="auth-field-hint">Use at least {MIN_PASSWORD_LENGTH} characters.</span>
              {errors.password && <p id="signup-password-error" className="auth-field-error" role="alert">{errors.password}</p>}
            </div>

            <div className="auth-field">
              <label htmlFor="signup-confirm-password">Confirm password</label>
              <div className={'auth-input-wrap' + (errors.confirmPassword ? ' has-error' : '')}>
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  ref={confirmPasswordInputRef}
                  id="signup-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Enter your password again"
                  minLength={MIN_PASSWORD_LENGTH}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value)
                    clearError('confirmPassword')
                  }}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? 'signup-confirm-password-error' : undefined}
                  required
                />
                <button
                  className="auth-visibility-button"
                  type="button"
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  aria-pressed={showConfirmPassword}
                  disabled={submitting}
                >
                  {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p id="signup-confirm-password-error" className="auth-field-error" role="alert">{errors.confirmPassword}</p>
              )}
            </div>

            <label className="auth-checkbox auth-terms">
              <input
                ref={termsInputRef}
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) => {
                  setAcceptedTerms(event.target.checked)
                  clearError('terms')
                }}
                disabled={submitting}
                aria-invalid={Boolean(errors.terms)}
                aria-describedby={errors.terms ? 'signup-terms-error' : undefined}
                required
              />
              <span className="auth-checkbox-box"><Check size={12} /></span>
              <span>I agree to the terms of service and privacy policy.</span>
            </label>
            {errors.terms && <p id="signup-terms-error" className="auth-field-error auth-terms-error" role="alert">{errors.terms}</p>}

            <button className="auth-submit" type="submit" disabled={submitting} aria-busy={submitting}>
              {submitting ? (
                <>
                  <LoaderCircle size={17} className="spin-icon" aria-hidden="true" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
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

export default Signup
