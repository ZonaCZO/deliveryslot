import DeliveryFilters from '../components/DeliveryFilters'
import SlotList from '../components/SlotList'
import CreateSlotForm from '../components/CreateSlotForm'

function StaffSchedulePage({
  filters,
  slotList,
  onCreateSlot,
  onChangeSlotStatus
}) {
  return (
    <section className="staff-dashboard">
      <h1>Delivery schedule</h1>

      <p>Manage delivery slots and scheduled bookings.</p>

      <DeliveryFilters {...filters} />

      {filters.warehouse && filters.deliveryDate && (
        <>
          <CreateSlotForm
            deliveryDate={filters.deliveryDate}
            busy={filters.busy}
            onCreate={onCreateSlot}
          />

          <SlotList
            {...slotList}
            onChangeSlotStatus={onChangeSlotStatus}
          />
        </>
      )}
    </section>
  )
}

export default StaffSchedulePage