const { useState, useEffect } = React;

const BookingForm = ({ event, onSubmitBooking, isSubmitting, currentUser }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    category: 'Student',
    tickets: 1
  });

  const [errors, setErrors] = useState({});

  // Pre-fill form data if student user is logged in or when event changes
  useEffect(() => {
    if (currentUser && currentUser.role === 'student') {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        department: currentUser.department || '',
        category: currentUser.category || 'Student',
        tickets: 1
      });
    } else {
      setFormData((prev) => ({ ...prev, tickets: 1 }));
    }
    setErrors({});
  }, [event, currentUser]);

  if (!event) return null;

  const isSoldOut = event.available_tickets === 0;

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Client-side Validation Logic
  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

    if (!formData.name.trim()) {
      newErrors.name = "Name is required.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email ID is required.";
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = "Enter a valid email address (e.g. name@domain.com).";
    }

    if (!formData.department.trim()) {
      newErrors.department = "Department name is required.";
    }

    const ticketsNum = parseInt(formData.tickets, 10);
    if (!formData.tickets && formData.tickets !== 0) {
      newErrors.tickets = "Number of tickets is required.";
    } else if (isNaN(ticketsNum) || ticketsNum <= 0) {
      newErrors.tickets = "Tickets must be a positive number greater than 0.";
    } else if (ticketsNum > event.available_tickets) {
      newErrors.tickets = `Cannot request ${ticketsNum} tickets. Only ${event.available_tickets} available.`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form Submission Handler
  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmitBooking({
        eventId: event.id,
        name: formData.name.trim(),
        email: formData.email.trim(),
        department: formData.department.trim(),
        category: formData.category,
        tickets: parseInt(formData.tickets, 10)
      }, setErrors);
    }
  };

  // Reset Form Handler
  const handleResetForm = () => {
    if (currentUser && currentUser.role === 'student') {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        department: currentUser.department || '',
        category: currentUser.category || 'Student',
        tickets: 1
      });
    } else {
      setFormData({
        name: '',
        email: '',
        department: '',
        category: 'Student',
        tickets: 1
      });
    }
    setErrors({});
  };

  // Dynamic price calculation
  const ticketsCount = parseInt(formData.tickets, 10) || 0;
  const totalPrice = ticketsCount > 0 ? (ticketsCount * event.price).toFixed(2) : '0.00';

  return (
    <div className="glass-card booking-card">
      <div className="card-header-title">
        <h2>
          <i className="fas fa-ticket-alt" style={{ color: 'var(--primary)', marginRight: '8px' }}></i>
          Ticket Booking Module
        </h2>
        <p>Book your pass for <strong>{event.name}</strong></p>

        {currentUser && (
          <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--success)', fontWeight: '600' }}>
            <i className="fas fa-check-circle"></i> Auto-filled for logged in student: {currentUser.name}
          </div>
        )}
      </div>

      {isSoldOut ? (
        <div className="sold-out-banner" style={{
          padding: '24px',
          background: 'var(--danger-bg)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--danger)',
          textAlign: 'center',
          fontWeight: '700'
        }}>
          <i className="fas fa-exclamation-circle" style={{ fontSize: '2rem', marginBottom: '8px', display: 'block' }}></i>
          THIS EVENT IS CURRENTLY SOLD OUT!
          <p style={{ fontSize: '0.85rem', fontWeight: '400', marginTop: '4px', color: 'var(--text-muted)' }}>
            No tickets remain for this department event. Please select another event.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          {/* User Name Input */}
          <div className="form-group">
            <label className="form-label">
              Full Name <span className="req">*</span>
            </label>
            <input
              type="text"
              name="name"
              className={`form-input ${errors.name ? 'has-error' : ''}`}
              placeholder="e.g. John Doe / Prof. Smith"
              value={formData.name}
              onChange={handleChange}
            />
            {errors.name && <div className="error-text"><i className="fas fa-info-circle"></i> {errors.name}</div>}
          </div>

          {/* Email ID Input */}
          <div className="form-group">
            <label className="form-label">
              Email Address <span className="req">*</span>
            </label>
            <input
              type="email"
              name="email"
              className={`form-input ${errors.email ? 'has-error' : ''}`}
              placeholder="e.g. john.doe@university.edu"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <div className="error-text"><i className="fas fa-info-circle"></i> {errors.email}</div>}
          </div>

          {/* Department & User Category Row */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Department <span className="req">*</span>
              </label>
              <input
                type="text"
                name="department"
                className={`form-input ${errors.department ? 'has-error' : ''}`}
                placeholder="e.g. Computer Science"
                value={formData.department}
                onChange={handleChange}
              />
              {errors.department && <div className="error-text"><i className="fas fa-info-circle"></i> {errors.department}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">
                User Role / Category <span className="req">*</span>
              </label>
              <select
                name="category"
                className="form-select"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="Student">Student</option>
                <option value="Faculty">Faculty</option>
                <option value="Staff">Staff</option>
                <option value="External Guest">External Guest</option>
              </select>
            </div>
          </div>

          {/* Tickets Required Input */}
          <div className="form-group">
            <label className="form-label">
              Number of Tickets Required <span className="req">*</span> (Max: {event.available_tickets})
            </label>
            <input
              type="number"
              name="tickets"
              min="1"
              max={event.available_tickets}
              className={`form-input ${errors.tickets ? 'has-error' : ''}`}
              value={formData.tickets}
              onChange={handleChange}
            />
            {errors.tickets && <div className="error-text"><i className="fas fa-info-circle"></i> {errors.tickets}</div>}
          </div>

          {/* Dynamic Price Calculation */}
          <div className="price-summary-box">
            <div className="calc-text">
              Total ({ticketsCount} ticket{ticketsCount !== 1 ? 's' : ''} × ₹{event.price.toFixed(2)})
            </div>
            <div className="grand-total">
              ₹{totalPrice}
            </div>
          </div>

          {/* Form Action Buttons (Submit & Reset) */}
          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={handleResetForm}
              disabled={isSubmitting}
            >
              <i className="fas fa-undo"></i> Reset Form
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i> Processing...
                </>
              ) : (
                <>
                  <i className="fas fa-check-circle"></i> Confirm & Book Tickets
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

window.BookingForm = BookingForm;
