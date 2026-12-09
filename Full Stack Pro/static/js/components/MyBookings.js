const { useState, useEffect } = React;

const MyBookings = ({ currentUser, onViewReceipt, onRefreshEvents, showToast }) => {
  const [userBookings, setUserBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchUserBookings = async () => {
    if (!currentUser || !currentUser.email) return;

    setIsLoading(true);
    try {
      const res = await fetch(`/api/user/bookings?email=${encodeURIComponent(currentUser.email)}`);
      const data = await res.json();
      if (data.status === 'success') {
        setUserBookings(data.bookings || []);
      }
    } catch (err) {
      console.error('Error fetching user bookings:', err);
      showToast('error', 'Failed to load your event tickets.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserBookings();
  }, [currentUser]);

  const handleCancelMyBooking = async (bookingId) => {
    if (!window.confirm(`Are you sure you want to cancel booking ${bookingId}?`)) {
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
        showToast('success', 'Your booking has been cancelled and refunded.');
        fetchUserBookings();
        onRefreshEvents();
      } else {
        showToast('error', data.message || 'Failed to cancel ticket.');
      }
    } catch (err) {
      console.error('Error cancelling ticket:', err);
      showToast('error', 'Error while cancelling ticket.');
    } finally {
      setCancellingId(null);
    }
  };

  if (!currentUser) return null;

  return (
    <div className="glass-card admin-section">
      <div className="admin-section-header">
        <div>
          <h2>
            <i className="fas fa-ticket-alt" style={{ color: 'var(--primary)', marginRight: '8px' }}></i>
            My Booked Event Tickets ({userBookings.length})
          </h2>
          <p>Logged in as <strong>{currentUser.name}</strong> ({currentUser.email})</p>
        </div>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <i className="fas fa-circle-notch fa-spin" style={{ fontSize: '2rem', color: 'var(--primary)' }}></i>
          <p style={{ marginTop: '10px', color: 'var(--text-muted)' }}>Fetching your event tickets...</p>
        </div>
      ) : userBookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px 20px', background: 'var(--input-bg)', borderRadius: 'var(--radius-md)' }}>
          <i className="fas fa-ticket-alt" style={{ fontSize: '3rem', color: 'var(--text-muted)', marginBottom: '12px', display: 'block' }}></i>
          <h3>No Active Event Tickets Found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '4px' }}>You haven't booked any event tickets yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {userBookings.map(b => (
            <div key={b.booking_id} className="glass-card" style={{ padding: '20px', position: 'relative', borderTop: '4px solid var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span className="booking-id-tag" style={{ margin: 0, padding: '4px 8px', fontSize: '0.85rem' }}>
                  REF: {b.booking_id}
                </span>
                <span className="badge badge-success">Confirmed</span>
              </div>

              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '4px' }}>{b.event_name}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                <i className="fas fa-university" style={{ marginRight: '6px' }}></i>{b.department_name}
              </p>

              <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                <div><i className="fas fa-clock" style={{ width: '20px', color: 'var(--primary)' }}></i> <strong>Date & Time:</strong> {b.date_time}</div>
                <div><i className="fas fa-map-marker-alt" style={{ width: '20px', color: 'var(--primary)' }}></i> <strong>Venue:</strong> {b.venue}</div>
                <div><i className="fas fa-ticket-alt" style={{ width: '20px', color: 'var(--primary)' }}></i> <strong>Tickets:</strong> {b.tickets_booked} Pass(es)</div>
                <div><i className="fas fa-rupee-sign" style={{ width: '20px', color: 'var(--success)' }}></i> <strong>Total Paid:</strong> ₹{b.total_amount.toFixed(2)}</div>
              </div>

              <div style={{ display: 'flex', gap: '10px', paddingTop: '12px', borderTop: '1px dashed var(--card-border)' }}>
                <button
                  className="btn-secondary"
                  style={{ flex: 1, padding: '8px', fontSize: '0.85rem' }}
                  onClick={() => onViewReceipt(b)}
                >
                  <i className="fas fa-receipt"></i> View Pass
                </button>
                <button
                  className="btn-danger-sm"
                  style={{ flex: 1, justifyContent: 'center' }}
                  disabled={cancellingId === b.booking_id}
                  onClick={() => handleCancelMyBooking(b.booking_id)}
                >
                  {cancellingId === b.booking_id ? <i className="fas fa-spinner fa-spin"></i> : <><i className="fas fa-times-circle"></i> Cancel Pass</>}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

window.MyBookings = MyBookings;
