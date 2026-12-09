const EventDetails = ({ event }) => {
  if (!event) {
    return (
      <div className="glass-card event-details-card" style={{ padding: '30px', textAlign: 'center' }}>
        <p>Select an event to view details</p>
      </div>
    );
  }

  const isSoldOut = event.available_tickets === 0;

  return (
    <div className="glass-card event-details-card">
      <div 
        className="event-hero-banner" 
        style={{ background: event.banner_color || 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}
      >
        <div className="banner-content">
          <span className="banner-category">{event.category}</span>
          <h2>{event.name}</h2>
          <p>{event.description}</p>
        </div>
      </div>

      <div className="event-info-body">
        {/* Department Name */}
        <div className="info-row">
          <div className="info-icon">
            <i className="fas fa-university"></i>
          </div>
          <div className="info-text">
            <label>Organizing Department</label>
            <p>{event.department}</p>
          </div>
        </div>

        {/* Date & Time */}
        <div className="info-row">
          <div className="info-icon">
            <i className="fas fa-clock"></i>
          </div>
          <div className="info-text">
            <label>Event Date & Time</label>
            <p>{event.date_time}</p>
          </div>
        </div>

        {/* Venue */}
        <div className="info-row">
          <div className="info-icon">
            <i className="fas fa-map-marker-alt"></i>
          </div>
          <div className="info-text">
            <label>Venue Location</label>
            <p>{event.venue}</p>
          </div>
        </div>

        {/* Ticket Price & Available Tickets Stats */}
        <div className="event-stats-grid">
          <div className="stat-box">
            <div className="stat-label">Ticket Price</div>
            <div className="stat-val">₹{event.price.toFixed(2)}</div>
          </div>

          <div className="stat-box">
            <div className="stat-label">Available Tickets</div>
            <div className="stat-val" style={{ color: isSoldOut ? 'var(--danger)' : 'var(--success)' }}>
              {event.available_tickets} / {event.total_tickets}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

window.EventDetails = EventDetails;
