const { useState, useEffect } = React;

const EventModal = ({ isOpen, onClose, eventToEdit, onSaveEvent }) => {
  const [formData, setFormData] = useState({
    name: '',
    department: '',
    date_time: '',
    venue: '',
    price: 150,
    total_tickets: 100,
    available_tickets: 100,
    category: 'Technical Fest',
    description: ''
  });

  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (eventToEdit) {
      setFormData({
        name: eventToEdit.name || '',
        department: eventToEdit.department || '',
        date_time: eventToEdit.date_time || '',
        venue: eventToEdit.venue || '',
        price: eventToEdit.price || 0,
        total_tickets: eventToEdit.total_tickets || 100,
        available_tickets: eventToEdit.available_tickets || 100,
        category: eventToEdit.category || 'Technical Fest',
        description: eventToEdit.description || ''
      });
    } else {
      setFormData({
        name: '',
        department: '',
        date_time: '',
        venue: '',
        price: 150,
        total_tickets: 100,
        available_tickets: 100,
        category: 'Technical Fest',
        description: ''
      });
    }
    setError('');
  }, [eventToEdit, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.department.trim() || !formData.date_time.trim() || !formData.venue.trim()) {
      setError('Please fill in all mandatory fields (Name, Department, Date/Time, Venue).');
      return;
    }

    setIsSaving(true);
    await onSaveEvent(formData, eventToEdit ? eventToEdit.id : null, setError);
    setIsSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="summary-ticket-card" style={{ maxWidth: '580px' }} onClick={(e) => e.stopPropagation()}>
        <div className="ticket-header" style={{ background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)' }}>
          <div className="success-icon" style={{ background: 'rgba(255, 255, 255, 0.2)' }}>
            <i className={`fas ${eventToEdit ? 'fa-edit' : 'fa-plus-circle'}`}></i>
          </div>
          <h3>{eventToEdit ? 'Edit Department Event' : 'Create New Department Event'}</h3>
          <p>Configure event details, ticket availability quota, and venue</p>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px', maxHeight: '75vh', overflowY: 'auto' }}>
          {error && (
            <div className="error-text" style={{ padding: '10px', background: 'var(--danger-bg)', borderRadius: 'var(--radius-sm)', marginBottom: '16px' }}>
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Event Title <span className="req">*</span></label>
            <input
              type="text"
              name="name"
              className="form-input"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. CodeStorm 2026 - Hackathon"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Organizing Department <span className="req">*</span></label>
              <input
                type="text"
                name="department"
                className="form-input"
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category <span className="req">*</span></label>
              <select name="category" className="form-select" value={formData.category} onChange={handleChange}>
                <option value="Technical Fest">Technical Fest</option>
                <option value="Seminar">Seminar</option>
                <option value="Workshop">Workshop</option>
                <option value="Competition">Competition</option>
                <option value="Symposium">Symposium</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date & Time <span className="req">*</span></label>
              <input
                type="text"
                name="date_time"
                className="form-input"
                value={formData.date_time}
                onChange={handleChange}
                placeholder="e.g. Nov 12, 2026 at 10:00 AM"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Venue Location <span className="req">*</span></label>
              <input
                type="text"
                name="venue"
                className="form-input"
                value={formData.venue}
                onChange={handleChange}
                placeholder="e.g. CS Seminar Hall B"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Ticket Price (₹)</label>
              <input
                type="number"
                name="price"
                min="0"
                step="5"
                className="form-input"
                value={formData.price}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Total Capacity</label>
              <input
                type="number"
                name="total_tickets"
                min="1"
                className="form-input"
                value={formData.total_tickets}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Available Tickets</label>
              <input
                type="number"
                name="available_tickets"
                min="0"
                max={formData.total_tickets}
                className="form-input"
                value={formData.available_tickets}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Event Description</label>
            <textarea
              name="description"
              className="form-input"
              rows="3"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of the event, tracks, or keynote speakers..."
            ></textarea>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSaving}>
              {isSaving ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-save"></i>} {eventToEdit ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

window.EventModal = EventModal;
