import { warsawTime } from '../api'

function BookingForm({
  selectedSlot,
  deliveryDate,
  userEmail,
  busy,
  onSubmit
}) {
  if (!selectedSlot) return null

  return (
    <section aria-labelledby="booking-title">
      <h2 id="booking-title">Booking details</h2>

      <p>
        Selected slot: {deliveryDate},{' '}
        {warsawTime(selectedSlot.start_time_utc)}–
        {warsawTime(selectedSlot.end_time_utc)}
      </p>

      <form onSubmit={onSubmit}>
        <label htmlFor="carrier-name">
          Carrier name
        </label>

        <input
          id="carrier-name"
          name="carrierName"
          maxLength={255}
          required
        />

        <label htmlFor="truck-registration">
          Truck registration
        </label>

        <input
          id="truck-registration"
          name="truckRegistration"
          maxLength={50}
          required
        />

        <label htmlFor="booking-email">
          Email address
        </label>

        <input
          id="booking-email"
          name="contactEmail"
          type="email"
          defaultValue={userEmail}
          maxLength={255}
          required
        />

        <button type="submit" disabled={busy}>
          {busy ? 'Booking…' : 'Confirm booking'}
        </button>
      </form>
    </section>
  )
}

export default BookingForm