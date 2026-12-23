import { useState } from 'react'
import ErrorMessage from '../components/ErrorMessage'

function LoginPage({ onSubmit, busy, error, success, onRegister }) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <main className="login-page">
      <section
        className="login-card"
        aria-labelledby="login-title"
      >
        <div className="login-brand">
          <span className="brand-name">DSBS</span>
          <p>Delivery Slot Booking System</p>
        </div>

        <h1 id="login-title">Sign in</h1>
        <p>Sign in to manage your deliveries.</p>

        <ErrorMessage message={error} />
        {success && <p className="auth-success" role="status">{success}</p>}

        <form onSubmit={onSubmit}>
          <label htmlFor="email">Email address</label>

          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="you@company.com"
            required
          />

          <label htmlFor="password">Password</label>

          <div className="password-field">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              aria-controls="password"
              onClick={() => setShowPassword(value => !value)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <button type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="auth-switch">
          <span>New carrier?</span>
          <button type="button" className="auth-link" onClick={onRegister} disabled={busy}>
            Create an account
          </button>
        </div>
      </section>
    </main>
  )
}

export default LoginPage