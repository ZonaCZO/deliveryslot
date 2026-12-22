import { warsawDate } from '../api'

function DeliveryFilters({
  warehouses,
  warehouse,
  deliveryDate,
  now,
  isStaff,
  busy,
  onWarehouseChange,
  onDateChange
}) {
  return (
    <>
      <label htmlFor="warehouse">Warehouse</label>

      <select
        id="warehouse"
        value={warehouse}
        disabled={busy}
        onChange={event => onWarehouseChange(event.target.value)}
      >
        <option value="" disabled>
          Select a warehouse
        </option>

        {warehouses.map(item => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>

      <div style={{ marginTop: '20px' }}>
        <label htmlFor="delivery-date">
          Delivery date
        </label>

        <input
          id="delivery-date"
          type="date"
          value={deliveryDate}
          disabled={busy}
          min={isStaff ? undefined : warsawDate(now)}
          onChange={event => onDateChange(event.target.value)}
          required
        />
      </div>
    </>
  )
}

export default DeliveryFilters