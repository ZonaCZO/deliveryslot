import DeliveryFilters from '../components/DeliveryFilters'
import SlotList from '../components/SlotList'
import BookingForm from '../components/BookingForm'
import BookingConfirmation from '../components/BookingConfirmation'


function BookingPage({
  filters,
  slotList,
  bookingForm,
  confirmation
}) {
  return (
    <section className="carrier-dashboard">
      <h1>Book a delivery</h1>

      <p>
        Select a warehouse and delivery date.
        Times are shown in Europe/Warsaw.
      </p>

      <DeliveryFilters {...filters} />

      {filters.warehouse && filters.deliveryDate && (
        <SlotList {...slotList} />
      )}

      <BookingConfirmation {...confirmation} />

      <BookingForm {...bookingForm} />

      
    </section>
  )
}

export default BookingPage