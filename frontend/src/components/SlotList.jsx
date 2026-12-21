import { warsawTime, statusLabel } from '../api'

function SlotList({
  slots,
  deliveryDate,
  isStaff,
  busy,
  loading,
  now,
  selectedSlot,
  onSelect,
  onRefresh,
  onChangeSlotStatus
}) {
  const sortedSlots = [...slots].sort(
    (a, b) =>
      Date.parse(a.start_time_utc) -
      Date.parse(b.start_time_utc)
  )

  return (
    <section aria-labelledby="slots-title">
      <div className="section-heading">
        <div>
          <h2 id="slots-title">
            {isStaff ? 'Delivery schedule' : 'Available delivery slots'}
          </h2>
          <p>{deliveryDate} · Europe/Warsaw</p>
        </div>

        <button
          type="button"
          className="secondary-button"
          disabled={busy || loading}
          onClick={onRefresh}
        >
          Refresh slots
        </button>
      </div>

      {loading ? (
        <div className="empty-state" role="status">
          Loading delivery slots…
        </div>
      ) : slots.length === 0 ? (
        <div className="empty-state" role="status">
          <h3>No slots found</h3>
          <p>Please choose another delivery date.</p>
        </div>
      ) : isStaff ? (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Time</th>
                <th scope="col">Reference</th>
                <th scope="col">Carrier</th>
                <th scope="col">Truck</th>
                <th scope="col">Contact email</th>
                <th scope="col">Status</th>
                <th scope="col">Action</th>
              </tr>
            </thead>

            <tbody>
              {sortedSlots.map(slot => {
                const rawStatus = String(
  slot.status ?? 'available'
).toLowerCase()

const status = slot.booking_id
  ? 'booked'
  : rawStatus === 'open'
    ? 'available'
    : rawStatus

const canManage =
  !slot.booking_id &&
  Date.parse(slot.start_time_utc) > now

                return (
                  <tr key={slot.id}>
                    <td>
                      {warsawTime(slot.start_time_utc)}–
                      {warsawTime(slot.end_time_utc)}
                    </td>

                    <td>{slot.booking_reference || '—'}</td>
                    <td>{slot.carrier_name || '—'}</td>
                    <td>{slot.truck_registration || '—'}</td>
                    <td>{slot.contact_email || '—'}</td>

                    <td>
                      <span className={`status-badge status-${status}`}>
                        {status === 'booked'
                          ? 'Booked'
                          : statusLabel(status)}
                      </span>
                    </td>
                    <td>
  {canManage && status === 'available' ? (
    <button
      type="button"
      className="cancel-button"
      disabled={busy}
      onClick={() => onChangeSlotStatus(slot.id, 'close')}
    >
      Close
    </button>
  ) : canManage && status === 'closed' ? (
    <button
      type="button"
      className="secondary-button"
      disabled={busy}
      onClick={() => onChangeSlotStatus(slot.id, 'reopen')}
    >
      Reopen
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
      ) : (
        <div className="slot-grid">
          {sortedSlots.map(slot => {
            const started =
              Date.parse(slot.start_time_utc) <= now

            const rawStatus = String(
  slot.status ?? 'available'
).toLowerCase()

const status = started
  ? 'started'
  : slot.booking_id
    ? 'booked'
    : rawStatus === 'open'
      ? 'available'
      : rawStatus

            const available = status === 'available'
            const selected = selectedSlot?.id === slot.id

            return (
              <button
                key={slot.id}
                type="button"
                className={`slot-card ${selected ? 'selected' : ''}`}
                disabled={busy || !available}
                aria-pressed={selected}
                onClick={() => onSelect(slot)}
              >
                <span className="slot-time">
                  {warsawTime(slot.start_time_utc)}–
                  {warsawTime(slot.end_time_utc)}
                </span>

                <div className="slot-card-footer">
                  <span className={`status-badge status-${status}`}>
                    {started ? 'Started' : statusLabel(status)}
                  </span>

                  {selected && (
                    <span className="selected-indicator">
                      Selected ✓
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default SlotList