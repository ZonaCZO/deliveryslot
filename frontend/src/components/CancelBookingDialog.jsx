import { useEffect, useRef } from 'react'

function CancelBookingDialog({
  booking,
  now,
  busy,
  onConfirm,
  onClose
}) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current

    if (dialog && !dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog?.open) {
        dialog.close()
      }
    }
  }, [])

  const canCancel =
    booking.status === 'active' &&
    Date.parse(booking.start_time_utc) > now

  return (
    <dialog
      ref={dialogRef}
      className="cancel-dialog"
      aria-labelledby="cancel-dialog-title"
      onCancel={event => {
        event.preventDefault()
        if (!busy) onClose()
      }}
    >
      <h2 id="cancel-dialog-title">
        Cancel this booking?
      </h2>

      <p>
        Booking reference: {booking.booking_reference}
      </p>

      <p>
        The delivery slot will become available
        to other carriers.
      </p>

      {!canCancel && (
        <p className="error-message" role="alert">
          This booking can no longer be cancelled.
        </p>
      )}

      <div className="confirmation-actions">
        <button
          type="button"
          className="secondary-button"
          disabled={busy}
          onClick={onClose}
        >
          Keep booking
        </button>

        <button
          type="button"
          className="danger-button"
          disabled={busy || !canCancel}
          onClick={() => onConfirm(booking)}
        >
          {busy ? 'Cancelling…' : 'Cancel booking'}
        </button>
      </div>
    </dialog>
  )
}

export default CancelBookingDialog