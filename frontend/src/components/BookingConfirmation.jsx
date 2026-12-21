import { warsawDate, warsawTime } from '../api'

function BookingConfirmation({ bookingConfirmation, onClose }) {
  if (!bookingConfirmation) return null

  return (
    <section
      aria-labelledby="confirmation-title"
      role="status"
    >
      <h2 id="confirmation-title">
        Booking confirmed!
      </h2>

      <p>
        <strong>Booking reference:</strong>{' '}
        {bookingConfirmation.booking_reference}
      </p>

      <p>
        <strong>Date:</strong>{' '}
        {warsawDate(bookingConfirmation.start_time_utc)}
      </p>

      <p>
        <strong>Time:</strong>{' '}
        {warsawTime(bookingConfirmation.start_time_utc)}–
        {warsawTime(bookingConfirmation.end_time_utc)}
      </p>

      <p>
        <strong>Status:</strong> Confirmed
      </p>

      <button type="button" onClick={onClose}>
        Close confirmation
      </button>
    </section>
  )
}

export default BookingConfirmation