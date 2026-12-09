const EventSelector = ({ events, selectedEvent, onSelectEvent }) => {
  return (
    <div className="event-selector-section">
      <h3 className="section-title">
        <i className="fas fa-calendar-alt" style={{ color: 'var(--primary)' }}></i>
        Select Department Event
      </h3>
      <div className="event-tabs">
        {events.map((event) => {
          const isSelected = selectedEvent && selectedEvent.id === event.id;
          const isSoldOut = event.available_tickets === 0;

          let badgeClass = "badge-success";
          let badgeText = `${event.available_tickets} Left`;

          if (isSoldOut) {
            badgeClass = "badge-danger";
            badgeText = "Sold Out";
          } else if (event.available_tickets <= 15) {
            badgeClass = "badge-warning";
            badgeText = `Fast Filling (${event.available_tickets})`;
          }

          return (
            <div
              key={event.id}
              className={`event-tab-card ${isSelected ? 'active' : ''}`}
              onClick={() => onSelectEvent(event)}
            >
              <div className="tab-info">
                <h3>{event.name}</h3>
                <span>{event.department} • {event.category}</span>
              </div>
              <div className="tab-badge">
                <span className={`badge ${badgeClass}`}>
                  {badgeText}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

window.EventSelector = EventSelector;
