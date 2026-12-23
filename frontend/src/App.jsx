import './App.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from './api'
import { useNow } from './hooks/useNow'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ProfilePage from './pages/ProfilePage'
import Navigation from './components/Navigation'
import ErrorMessage from './components/ErrorMessage'
import BookingPage from './pages/BookingPage'
import StaffSchedulePage from './pages/StaffSchedulePage'
import MyBookings from './components/MyBookings'
import SuccessNotification from './components/SuccessNotification'
// Refactor guide: all target paths below are relative to frontend/src/.
// Keep App.jsx as the composition root: session, activePage and page selection.
// Extract incrementally; preserve API payloads, CSS classes and current behavior.
function App() {
  // TODO -> hooks/useAuth.js: session/token/isStaff, login/logout and 401 handling.
  // Clear booking/slot state in App when the authenticated user changes.
  // Keep bearer credentials in memory; refreshing the page requires sign-in.
  const [session, setSession] = useState(null)
  const [authPage, setAuthPage] = useState('login')
  const [activePage, setActivePage] = useState('booking')
  // TODO -> hooks/useDeliveryData.js: warehouse/date selection, slots, bookings,
  // loading/revision, data-loading effects, booking/cancellation and filter reset.
  // Return data/actions to BookingPage and StaffSchedulePage; do not duplicate API state.
  const [warehouses, setWarehouses] = useState([])
  const [warehouse, setWarehouse] = useState('')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [slots, setSlots] = useState([])
  const [bookings, setBookings] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [bookingConfirmation, setBookingConfirmation] = useState(null)
  const [pendingCancelId, setPendingCancelId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

const dismissSuccess = useCallback(() => {
  setSuccess('')
}, [])
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(false)
  const [revision, setRevision] = useState(0)
  const actionLock = useRef(false)
  const now = useNow()
  const token = session?.token
  const isStaff = session?.user?.role === 'warehouse_staff'

  // TODO -> hooks/useAuth.js: expose an unauthorized-session handler.
  // Keep ordinary request errors with their owning page/hook; preserve AbortError handling.
  const handleError = useCallback(error => {
    if (error.name === 'AbortError') return
    if (error.status === 401 && token) {
      setSession(null)
      setBookings([])
      setSlots([])
      setSelectedSlot(null)
      setBookingConfirmation(null)
      setPendingCancelId(null)
      setError('Your session has expired. Please sign in again.')
    } else setError(error.message)
  }, [token])

  // TODO -> hooks/useDeliveryData.js: move all three loading effects below.
  // Preserve AbortController cleanup, token dependencies and carrier/staff route selection.
  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    api('/warehouses', { token, signal: controller.signal })
      .then(setWarehouses).catch(handleError)
    return () => controller.abort()
  }, [token, handleError])

  useEffect(() => {
    if (!token || isStaff) return
    const controller = new AbortController()
    api('/bookings/my', { token, signal: controller.signal })
      .then(setBookings).catch(handleError)
    return () => controller.abort()
  }, [token, isStaff, revision, handleError])

  useEffect(() => {
    if (!token || !warehouse || !deliveryDate) return
    const controller = new AbortController()
    api(`${isStaff ? '/staff/schedule' : '/slots'}?date=${deliveryDate}`, { token, signal: controller.signal })
      .then(setSlots).catch(handleError)
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [token, warehouse, deliveryDate, revision, isStaff, handleError])

  // TODO -> hooks/useAsyncAction.js: move runAction with busy/error/actionLock.
  // Preserve the synchronous ref lock so double-clicks cannot submit twice.
  async function runAction(work) {
    if (actionLock.current) return
    actionLock.current = true
    setBusy(true)
    setError('')
    setSuccess('')
    try { await work() } catch (error) { handleError(error) }
    finally { actionLock.current = false; setBusy(false) }
  
  }

  // TODO -> pages/LoginPage.jsx: read form fields there, then call useAuth.login.
  // Keep navigation and delivery-state reset in App after a successful login.
  function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    runAction(async () => {
      const result = await api('/auth/login', { method: 'POST', body: { email: form.get('email'), password: form.get('password') } })
      if (typeof result?.token !== 'string' || !result.user || !['carrier', 'warehouse_staff'].includes(result.user.role)) {
        throw new Error('Invalid login response. Check the API configuration.')
      }
      setSession(result)
      setActivePage('booking')
      setWarehouses([])
      setWarehouse('')
      setDeliveryDate('')
    })
  }

  function navigateAuth(page) {
    if (busy) return
    setError('')
    setSuccess('')
    setAuthPage(page)
  }

  function handleRegister(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    runAction(async () => {
      const password = form.get('password')
      if (password !== form.get('confirmPassword')) {
        throw new Error('Passwords do not match.')
      }
      const result = await api('/auth/register', {
        method: 'POST',
        body: { email: form.get('email'), password }
      })
      if (result?.user?.role !== 'carrier') {
        throw new Error('Invalid registration response. Check the API configuration.')
      }
      setAuthPage('login')
      setSuccess('Account created successfully. You can now sign in.')
    })
  }

  // TODO -> components/BookingForm.jsx: keep FormData extraction/form reset in the form.
  // TODO -> hooks/useDeliveryData.js: accept a plain booking payload, send POST,
  // update confirmation and refresh data. Preserve the 409 refresh/selection reset.
  function handleBooking(event) {
    event.preventDefault()
    if (!selectedSlot) return
    const form = event.currentTarget
    const fields = new FormData(form)
    runAction(async () => {
      try {
        const result = await api('/bookings', { token, method: 'POST', body: {
          slotId: selectedSlot.id, carrierName: fields.get('carrierName'),
          truckRegistration: fields.get('truckRegistration'), contactEmail: fields.get('contactEmail'),
        } })
        setBookingConfirmation({ ...result, ...selectedSlot, id: result.id, carrier_name: fields.get('carrierName') })
        setSuccess('Booking confirmed successfully.')
        setSelectedSlot(null)
        setSlots([])
        setLoading(true)
        setRevision(value => value + 1)
        form.reset()
      } catch (error) {
        if (error.status === 409) {
          setSelectedSlot(null)
          setSlots([])
          setLoading(true)
          setRevision(value => value + 1)
        }
        throw error
      }
    })
  }

  // TODO -> hooks/useDeliveryData.js: move cancellation and availability refresh here.
  // MyBookings receives onCancel; ownership/time validation remains on the backend.
  function handleCancelBooking(booking) {

    runAction(async () => {
      await api(`/bookings/${booking.id}/cancel`, { token, method: 'PATCH' })
      setSuccess('Booking cancelled successfully.')
      setBookings(items => items.map(item => item.id === booking.id ? { ...item, status: 'cancelled' } : item))
      setBookingConfirmation(null)
      setPendingCancelId(null)
      setRevision(value => value + 1)
    })
  }

  // TODO -> hooks/useAuth.js: revoke the backend session on logout.
  // App should clear user-specific page data after successful logout.
  function handleCreateSlot(payload) {
  if (!isStaff) return

  runAction(async () => {
    await api('/staff/slots', {
      token,
      method: 'POST',
      body: payload
    })
    setSuccess('Delivery slot created successfully.')

    setLoading(true)
    setRevision(value => value + 1)
  })
}

function handleChangeSlotStatus(slotId, action) {
  if (!isStaff || !['close', 'reopen'].includes(action)) {
    return
  }

  runAction(async () => {
    await api(`/staff/slots/${slotId}/${action}`, {
      token,
      method: 'PATCH'
    })
    setSuccess(
  action === 'close'
    ? 'Delivery slot closed successfully.'
    : 'Delivery slot reopened successfully.'
)

    setLoading(true)
    setRevision(value => value + 1)
  })
}
  function handleLogout() {
    runAction(async () => {
      await api('/auth/logout', { token, method: 'POST' })
      setSession(null)
      setBookings([])
      setSlots([])
      setSelectedSlot(null)
      setBookingConfirmation(null)
      setPendingCancelId(null)
    })
  }

  // TODO -> hooks/useDeliveryData.js: preserve resetting stale slot selection
  // and confirmation whenever warehouse/date changes.
  function changeFilter(setter, value) {
    setter(value)
    setSelectedSlot(null)
    setSlots([])
    setBookingConfirmation(null)
    setError('')
    setLoading(true)
  }

  // TODO -> pages/LoginPage.jsx: extract this entire unauthenticated return.
  // Props: onSubmit, busy, error. Preserve labels, autocomplete and required fields.
  if (!session) return authPage === 'register' ? (
    <RegisterPage onSubmit={handleRegister} busy={busy} error={error}
      onLogin={() => navigateAuth('login')} />
  ) : (
    <LoginPage onSubmit={handleSubmit} busy={busy} error={error}
      success={success} onRegister={() => navigateAuth('register')} />
  )
  

  return (
  <main className="app-shell">
    <section className="app-panel">
        {/* TODO -> components/Navigation.jsx: extract this nav; props activePage, isStaff, onNavigate. */}
        <Navigation
  activePage={activePage}
  isStaff={isStaff}
  onNavigate={setActivePage}
  onLogout={handleLogout}
  busy={busy}
/>
  <ErrorMessage message={error} />
  <SuccessNotification
  message={success}
  onClose={dismissSuccess}
/>
  {activePage === 'profile' && (
  <ProfilePage
    user={session.user}
    isStaff={isStaff}
    bookings={bookings}
  />
)}

{!isStaff && activePage === 'bookings' && (
  <section className="bookings-dashboard">
    <MyBookings
      bookings={bookings}
      now={now}
      busy={busy}
      pendingCancelId={pendingCancelId}
      onRequestCancel={setPendingCancelId}
      onCancel={handleCancelBooking}
      onKeepBooking={() => setPendingCancelId(null)}
    />
  </section>
)}
        {/* TODO -> pages/BookingPage.jsx and pages/StaffSchedulePage.jsx:
            split carrier booking view from staff schedule view; App selects by role.
            Both pages can reuse DeliveryFilters and SlotList. */}
        {activePage === 'booking' && (
  isStaff ? (
    <StaffSchedulePage
    onCreateSlot={handleCreateSlot}
onChangeSlotStatus={handleChangeSlotStatus}
      filters={{
        warehouses,
        warehouse,
        deliveryDate,
        now,
        isStaff,
        busy,
        onWarehouseChange: value =>
          changeFilter(setWarehouse, value),
        onDateChange: value =>
          changeFilter(setDeliveryDate, value)
      }}
      slotList={{
        slots,
        deliveryDate,
        isStaff,
        busy,
        loading,
        now,
        selectedSlot,
        onSelect: setSelectedSlot,
        onRefresh: () => {
          setLoading(true)
          setRevision(value => value + 1)
        }
      }}
    />
  ) : (
    <BookingPage
      filters={{
        warehouses,
        warehouse,
        deliveryDate,
        now,
        isStaff,
        busy,
        onWarehouseChange: value =>
          changeFilter(setWarehouse, value),
        onDateChange: value =>
          changeFilter(setDeliveryDate, value)
      }}
      slotList={{
        slots,
        deliveryDate,
        isStaff,
        busy,
        loading,
        now,
        selectedSlot,
        onSelect: setSelectedSlot,
        onRefresh: () => {
          setLoading(true)
          setRevision(value => value + 1)
        }
      }}
      bookingForm={{
        selectedSlot,
        deliveryDate,
        userEmail: session.user.email,
        busy,
        onSubmit: handleBooking
      }}
      confirmation={{
        bookingConfirmation,
        onClose: () => setBookingConfirmation(null)
      }}
      
    />
  )
)}
        {/* Keep sign-out in App/shared layout; delegate session revocation to useAuth. */}
        
      </section>
    </main>
  )
}
export default App
