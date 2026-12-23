import { useState } from 'react'
import ErrorMessage from '../components/ErrorMessage'

export default function RegisterPage({ onSubmit, busy, error, onLogin }) {
  const [showPassword, setShowPassword] = useState(false)
  const passwordType = showPassword ? 'text' : 'password'

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="register-title">
        <div className="login-brand">
          <span className="brand-name">DSBS</span>
          <p>Delivery Slot Booking System</p>
        </div>
        <h1 id="register-title">Create account</h1>
        <p>Register as a carrier to book delivery slots.</p>
        <ErrorMessage message={error} />

        <form onSubmit={onSubmit}>
          <label htmlFor="register-email">Email address</label>
          <input id="register-email" name="email" type="email"
            autoComplete="email" placeholder="you@company.com" maxLength={255} required />

          <label htmlFor="register-password">Password</label>
          <div className="password-field">
            <input id="register-password" name="password" type={passwordType}
              autoComplete="new-password" placeholder="At least 12 characters"
              minLength={12} maxLength={128} required />
            <button type="button" className="password-toggle" aria-controls="register-password confirm-password"
              aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <label htmlFor="confirm-password">Confirm password</label>
          <input id="confirm-password" name="confirmPassword" type={passwordType}
            autoComplete="new-password" placeholder="Repeat your password"
            minLength={12} maxLength={128} required />

          <button type="submit" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className="auth-switch">
          <span>Already registered?</span>
          <button type="button" className="auth-link" onClick={onLogin} disabled={busy}>Sign in</button>
        </div>
      </section>
    </main>
  )
}
