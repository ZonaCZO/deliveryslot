function Navigation({
  activePage,
  isStaff,
  onNavigate,
  onLogout,
  busy
}) {
  return (
    <nav className="top-navigation" aria-label="Main navigation">
      <span className="navigation-brand">DSBS</span>

      <div className="navigation-links">
        <button
          type="button"
          onClick={() => onNavigate('booking')}
          aria-current={
            activePage === 'booking' ? 'page' : undefined
          }
        >
          {isStaff ? 'Delivery schedule' : 'Book a delivery'}
        </button>

        {!isStaff && (
          <button
            type="button"
            onClick={() => onNavigate('bookings')}
            aria-current={
              activePage === 'bookings' ? 'page' : undefined
            }
          >
            My Bookings
          </button>
        )}

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          aria-current={
            activePage === 'profile' ? 'page' : undefined
          }
        >
          My Profile
        </button>
      </div>

      <div className="navigation-account">
        <span className="user-role">
          {isStaff ? 'Warehouse staff' : 'Carrier'}
        </span>

        <button
          type="button"
          onClick={onLogout}
          disabled={busy}
          className="logout-button"
        >
          Sign out
        </button>
      </div>
    </nav>
  )
}

export default Navigation