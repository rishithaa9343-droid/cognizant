const { useState, useEffect } = React;

const AdminDashboard = ({ events, onRefreshEvents, onOpenCreateEvent, onEditEvent, onDeleteEvent, showToast }) => {
  const [bookings, setBookings] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  // Fetch all bookings for admin
  const fetchBookings = async () => {
    setIsLoadingBookings(true);
    try {
      const res = await fetch('/api/bookings');
      const data = await res.json();
      if (data.status === 'success') {
        setBookings(data.bookings || []);
        setTotalRevenue(data.total_revenue || 0);
      }
    } catch (err) {
      console.error('Error fetching admin bookings:', err);
      showToast('error', 'Failed to load attendee bookings.');
    } finally {
      setIsLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Handle Cancel & Refund Booking
  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm(`Are you sure you want to cancel booking ${bookingId}? The tickets will be refunded back to event inventory.`)) {
      return;
    }

    setCancellingId(bookingId);
    try {
      const res = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: bookingId })
      });

      const data = await res.json();
      if (data.status === 'success') {
        showToast('success', data.message);
        fetchBookings();
        onRefreshEvents();
      } else {
        showToast('error', data.message || 'Failed to cancel booking.');
      }
    } catch (err) {
      console.error('Error cancelling booking:', err);
      showToast('error', 'Error occurred while processing cancellation.');
    } finally {
      setCancellingId(null);
    }
  };

  // Filter Bookings by search term
  const filteredBookings = bookings.filter(b => {
    const term = searchTerm.toLowerCase();
    return (
      b.booking_id.toLowerCase().includes(term) ||
      b.user_name.toLowerCase().includes(term) ||
      b.email.toLowerCase().includes(term) ||
      b.event_name.toLowerCase().includes(term) ||
      b.user_department.toLowerCase().includes(term)
    );
  });

  // Calculate ticket statistics
  const totalCapacity = events.reduce((sum, e) => sum + (e.total_tickets || 0), 0);
  const totalAvailable = events.reduce((sum, e) => sum + (e.available_tickets || 0), 0);
  const totalSold = totalCapacity - totalAvailable;

  return (
    <div className="admin-dashboard-wrapper">
      {/* Top Metrics Cards Grid */}
      <div className="admin-stats-grid">
        <div className="glass-card stat-metric-card">
          <div className="metric-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
            <i className="fas fa-ticket-alt"></i>
          </div>
          <div className="metric-info">
            <span className="metric-title">Total Bookings</span>
            <span className="metric-value">{bookings.length}</span>
          </div>
        </div>

        <div className="glass-card stat-metric-card">
          <div className="metric-icon" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
            <i className="fas fa-rupee-sign"></i>
          </div>
          <div className="metric-info">
            <span className="metric-title">Total Revenue</span>
            <span className="metric-value">₹{totalRevenue.toFixed(2)}</span>
          </div>
        </div>

        <div className="glass-card stat-metric-card">
          <div className="metric-icon" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
            <i className="fas fa-calendar-check"></i>
          </div>
          <div className="metric-info">
            <span className="metric-title">Active Events</span>
            <span className="metric-value">{events.length}</span>
          </div>
        </div>

        <div className="glass-card stat-metric-card">
          <div className="metric-icon" style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}>
            <i className="fas fa-chart-pie"></i>
          </div>
          <div className="metric-info">
            <span className="metric-title">Tickets Sold / Capacity</span>
            <span className="metric-value">{totalSold} / {totalCapacity}</span>
          </div>
        </div>
      </div>

      {/* Event Management Section */}
      <div className="glass-card admin-section" style={{ marginBottom: '32px' }}>
        <div className="admin-section-header">
          <div>
            <h2><i className="fas fa-calendar-plus" style={{ color: 'var(--primary)', marginRight: '8px' }}></i> Manage Department Events</h2>
            <p>Create, update, or cancel campus events and manage ticket quotas</p>
          </div>
          <button className="btn-primary" onClick={onOpenCreateEvent}>
            <i className="fas fa-plus"></i> Create New Event
          </button>
        </div>

        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Event ID</th>
                <th>Event Name & Dept</th>
                <th>Category</th>
                <th>Date & Venue</th>
                <th>Price</th>
                <th>Available / Total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center' }}>No events found.</td></tr>
              ) : (
                events.map(event => (
                  <tr key={event.id}>
                    <td><code>#{event.id}</code></td>
                    <td>
                      <strong>{event.name}</strong><br/>
                      <small style={{ color: 'var(--text-muted)' }}>{event.department}</small>
                    </td>
                    <td><span className="badge badge-category">{event.category}</span></td>
                    <td>
                      <small><strong>{event.date_time}</strong></small><br/>
                      <small style={{ color: 'var(--text-muted)' }}>{event.venue}</small>
                    </td>
                    <td><strong>₹{event.price.toFixed(2)}</strong></td>
                    <td>
                      <span className={`badge ${event.available_tickets === 0 ? 'badge-danger' : 'badge-success'}`}>
                        {event.available_tickets} / {event.total_tickets}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="btn-action-icon edit-btn"
                          onClick={() => onEditEvent(event)}
                          title="Edit Event"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          className="btn-action-icon delete-btn"
                          onClick={() => onDeleteEvent(event.id)}
                          title="Delete Event"
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bookings Overview & Audit Section */}
      <div className="glass-card admin-section">
        <div className="admin-section-header">
          <div>
            <h2><i className="fas fa-users-cog" style={{ color: 'var(--success)', marginRight: '8px' }}></i> Attendee Bookings Overview</h2>
            <p>Live transaction records, search attendees, and process cancellations</p>
          </div>
          <div className="search-box">
            <i className="fas fa-search search-icon"></i>
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search by Name, Email, Ref ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Booking Ref ID</th>
                <th>Attendee Name & Email</th>
                <th>Department</th>
                <th>Event Name</th>
                <th>Tickets</th>
                <th>Total Paid</th>
                <th>Date / Time</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingBookings ? (
                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '30px' }}><i className="fas fa-spinner fa-spin"></i> Loading bookings...</td></tr>
              ) : filteredBookings.length === 0 ? (
                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '30px' }}>No bookings found matching "{searchTerm}".</td></tr>
              ) : (
                filteredBookings.map(b => (
                  <tr key={b.booking_id}>
                    <td><code>{b.booking_id}</code></td>
                    <td>
                      <strong>{b.user_name}</strong><br/>
                      <small style={{ color: 'var(--text-muted)' }}>{b.email}</small>
                    </td>
                    <td>{b.user_department} ({b.category})</td>
                    <td><strong>{b.event_name}</strong></td>
                    <td><span className="badge badge-category">{b.tickets_booked} Ticket(s)</span></td>
                    <td><strong style={{ color: 'var(--success)' }}>₹{b.total_amount.toFixed(2)}</strong></td>
                    <td><small>{b.timestamp}</small></td>
                    <td>
                      <button
                        className="btn-danger-sm"
                        disabled={cancellingId === b.booking_id}
                        onClick={() => handleCancelBooking(b.booking_id)}
                        title="Cancel & Refund Ticket"
                      >
                        {cancellingId === b.booking_id ? (
                          <i className="fas fa-spinner fa-spin"></i>
                        ) : (
                          <>
                            <i className="fas fa-ban"></i> Refund
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

window.AdminDashboard = AdminDashboard;
