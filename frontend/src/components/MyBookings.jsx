import { warsawDate, warsawTime, statusLabel } from '../api'
import CancelBookingDialog from './CancelBookingDialog'


function MyBookings({
  bookings,
  now,
  busy,
  pendingCancelId,
  onRequestCancel,
  onCancel,
  onKeepBooking
}) {
  const sortedBookings = [...bookings].sort(
    (a, b) =>
      Date.parse(a.start_time_utc) -
      Date.parse(b.start_time_utc)
  )

  const pendingBooking = bookings.find(
    booking => booking.id === pendingCancelId
  )

  return (
    <section aria-labelledby="my-bookings-title">
      <h2 id="my-bookings-title">My Bookings</h2>

      <p>View and manage your delivery bookings.</p>

      {bookings.length === 0 ? (
        <div className="empty-state" role="status">
          <h3>No bookings yet</h3>
          <p>Your delivery bookings will appear here.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Reference</th>
                <th scope="col">Date</th>
                <th scope="col">Time</th>
                <th scope="col">Carrier</th>
                <th scope="col">Truck</th>
                <th scope="col">Status</th>
                <th scope="col">Action</th>
              </tr>
            </thead>

            <tbody>
              {sortedBookings.map(booking => {
                const canCancel =
                  booking.status === 'active' &&
                  Date.parse(booking.start_time_utc) > now

                return (
                  <tr key={booking.id}>
                    <td>{booking.booking_reference}</td>

                    <td>
                      {warsawDate(booking.start_time_utc)}
                    </td>

                    <td>
                      {warsawTime(booking.start_time_utc)}–
                      {warsawTime(booking.end_time_utc)}
                    </td>

                    <td>{booking.carrier_name}</td>

                    <td>{booking.truck_registration}</td>

                    <td>
                      <span className={`status-badge status-${booking.status}`}>
                        {statusLabel(booking.status)}
                      </span>
                    </td>

                    <td>
                      {canCancel ? (
                        <button
                          type="button"
                          className="cancel-button"
                          disabled={busy}
                          onClick={() => onRequestCancel(booking.id)}
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="muted-text">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {pendingBooking && (
  <CancelBookingDialog
    booking={pendingBooking}
    now={now}
    busy={busy}
    onConfirm={onCancel}
    onClose={onKeepBooking}
  />
)}
    </section>
  )
}

export default MyBookings