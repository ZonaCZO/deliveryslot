function ProfilePage({ user, isStaff, bookings }) {
  const totalBookings = bookings.length

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === 'active'
  ).length

  return (
    <section className="profile-page">
      <h1>My Profile</h1>

      <div className="profile-card">
        <h2>Account information</h2>

        <div className="profile-info">
          <div>
            <span>Email address</span>
            <strong>{user.email}</strong>
          </div>

          <div>
            <span>Account type</span>
            <strong>
              {isStaff ? 'Warehouse staff' : 'Carrier'}
            </strong>
          </div>
        </div>
      </div>

      {!isStaff && (
        <div className="profile-card">
          <h2>Booking overview</h2>

          <div className="profile-statistics">
            <div className="profile-stat">
              <span>Total bookings</span>
              <strong>{totalBookings}</strong>
            </div>

            <div className="profile-stat">
              <span>Confirmed bookings</span>
              <strong>{confirmedBookings}</strong>
            </div>

            <div className="profile-stat">
              <span>Cancelled bookings</span>
              <strong>
                {bookings.filter(
                  (booking) => booking.status === 'cancelled'
                ).length}
              </strong>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default ProfilePage