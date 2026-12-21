import { useEffect } from 'react'

function SuccessNotification({ message, onClose }) {
  useEffect(() => {
    if (!message) return

    const timer = setTimeout(onClose, 5000)

    return () => clearTimeout(timer)
  }, [message, onClose])

  if (!message) return null

  return (
    <div className="success-notification" role="status">
      <span className="success-icon">✓</span>

      <span>{message}</span>

      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onClose}
      >
        ×
      </button>
    </div>
  )
}

export default SuccessNotification