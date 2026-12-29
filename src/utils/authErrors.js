const FRIENDLY_ERRORS = {
  invalid_credentials: 'Incorrect email or password. Please check your details and try again.',
  email_not_confirmed: 'Please confirm your email address before signing in. Check your inbox for the confirmation link.',
  user_already_exists: 'An account with this email address already exists. Try signing in instead.',
  email_exists: 'An account with this email address already exists. Try signing in instead.',
  weak_password: 'That password is too weak. Use at least 8 characters with a mix of letters and numbers.',
  over_email_send_rate_limit: 'Too many attempts. Please wait a moment before trying again.',
  over_request_rate_limit: 'Too many attempts. Please wait a moment before trying again.',
  over_sms_send_rate_limit: 'Too many attempts. Please wait a moment before trying again.',
  rate_limit_exceeded: 'Too many attempts. Please wait a moment before trying again.',
  email_address_invalid: 'Please enter a valid email address.',
  validation_failed: 'Please check the form details and try again.',
  signup_disabled: 'New account signups are currently disabled.',
  email_address_not_authorized: "This email address isn't allowed to create an account. Try a different email.",
  user_banned: 'This account has been disabled. Please contact support for help.',
  flow_state_expired: 'This link has expired or has already been used. Please request a new one.',
  flow_state_not_found: 'This link has expired or has already been used. Please request a new one.',
  otp_expired: 'This link has expired or has already been used. Please request a new one.',
  captcha_failed: 'Security check failed. Please try again.',
  provider_disabled: 'This sign-in method is currently unavailable.',
  session_expired: 'Your session has expired. Please sign in again.',
}

const MESSAGE_HINTS = [
  [/invalid login credentials/i, FRIENDLY_ERRORS.invalid_credentials],
  [/email not confirmed/i, FRIENDLY_ERRORS.email_not_confirmed],
  [/user already registered|already been registered|already exists/i, FRIENDLY_ERRORS.user_already_exists],
  [/password should be at least|weak password|password is too weak/i, FRIENDLY_ERRORS.weak_password],
  [/for security purposes|rate limit|too many requests/i, FRIENDLY_ERRORS.over_request_rate_limit],
  [/email address.*invalid|unable to validate email|invalid email/i, FRIENDLY_ERRORS.email_address_invalid],
  [/signups? not allowed|signup is disabled/i, FRIENDLY_ERRORS.signup_disabled],
  [/expired|invalid.*link/i, FRIENDLY_ERRORS.flow_state_expired],
  [/failed to fetch|networkerror|network request failed|load failed/i, "We couldn't connect to Supabase. Check your internet connection and try again."],
]

export function getFriendlyAuthError(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback

  const code = typeof error.code === 'string' ? error.code.toLowerCase() : ''
  if (code && FRIENDLY_ERRORS[code]) return FRIENDLY_ERRORS[code]

  if (error.status === 429) return FRIENDLY_ERRORS.over_request_rate_limit

  const message = typeof error.message === 'string' ? error.message : ''
  for (const [pattern, friendlyMessage] of MESSAGE_HINTS) {
    if (pattern.test(message)) return friendlyMessage
  }

  return fallback
}
