const BookingSummary = ({ booking, onClose }) => {
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="summary-ticket-card" onClick={(e) => e.stopPropagation()}>
        {/* Ticket Header */}
        <div className="ticket-header">
          <div className="success-icon">
            <i className="fas fa-check"></i>
          </div>
          <h3>Booking Confirmed!</h3>
          <p>Your department event tickets have been successfully generated</p>
        </div>

        {/* Ticket Content */}
        <div className="ticket-body">
          {/* Booking ID Tag */}
          <div className="booking-id-tag">
            <i className="fas fa-barcode" style={{ marginRight: '8px' }}></i>
            BOOKING REF: {booking.booking_id}
          </div>

          <div className="summary-details-list">
            <div className="summary-item">
              <span className="label">Attendee Name:</span>
              <span className="value">{booking.user_name}</span>
            </div>

            <div className="summary-item">
              <span className="label">Email Address:</span>
              <span className="value">{booking.email}</span>
            </div>

            <div className="summary-item">
              <span className="label">Department / Role:</span>
              <span className="value">{booking.user_department} ({booking.category})</span>
            </div>

            <div className="summary-item">
              <span className="label">Event Name:</span>
              <span className="value">{booking.event_name}</span>
            </div>

            <div className="summary-item">
              <span className="label">Organizing Department:</span>
              <span className="value">{booking.department_name}</span>
            </div>

            <div className="summary-item">
              <span className="label">Venue & Time:</span>
              <span className="value">{booking.venue} • {booking.date_time}</span>
            </div>

            <div className="summary-item">
              <span className="label">Tickets Booked:</span>
              <span className="value">{booking.tickets_booked} ticket(s)</span>
            </div>

            <div className="summary-item">
              <span className="label">Unit Price:</span>
              <span className="value">₹{booking.unit_price.toFixed(2)}</span>
            </div>
          </div>

          {/* Total Amount Row */}
          <div className="summary-total-row">
            <span>Total Paid:</span>
            <span className="total-price">₹{booking.total_amount.toFixed(2)}</span>
          </div>

          <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '14px' }}>
            Booked on {booking.timestamp}
          </div>
        </div>

        {/* Ticket Footer Action Buttons */}
        <div className="ticket-footer">
          <button className="btn-secondary" onClick={handlePrint} style={{ flex: 1 }}>
            <i className="fas fa-print"></i> Print Ticket
          </button>
          <button className="btn-primary" onClick={onClose} style={{ flex: 1 }}>
            <i className="fas fa-times-circle"></i> Close Summary
          </button>
        </div>
      </div>
    </div>
  );
};

window.BookingSummary = BookingSummary;
