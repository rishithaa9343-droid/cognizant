const { useState, useEffect } = React;

const App = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingSummary, setBookingSummary] = useState(null);
  const [notification, setNotification] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [theme, setTheme] = useState('dark');

  // User Auth & View Routing State
  const [activeTab, setActiveTab] = useState('student'); // 'student' | 'my-bookings' | 'admin'
  const [currentUser, setCurrentUser] = useState(null); // null | { name, email, role: 'student'|'admin', department }
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  // Load theme preference on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // Fetch events from backend API
  const fetchEvents = async () => {
    try {
      setIsLoadingEvents(true);
      const res = await fetch('/api/events');
      const data = await res.json();
      if (data.status === 'success') {
        setEvents(data.events);
        if (data.events.length > 0) {
          setSelectedEvent((prev) => {
            if (!prev) return data.events[0];
            const updated = data.events.find((e) => e.id === prev.id);
            return updated || data.events[0];
          });
        } else {
          setSelectedEvent(null);
        }
      }
    } catch (err) {
      console.error('Error fetching events:', err);
      showNotification('error', 'Failed to connect to event server.');
    } finally {
      setIsLoadingEvents(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Navigation Tab Change Handler
  const handleChangeTab = (tab) => {
    if (tab === 'admin' && (!currentUser || currentUser.role !== 'admin')) {
      setIsAuthOpen(true);
    } else if (tab === 'my-bookings' && (!currentUser || currentUser.role !== 'student')) {
      setIsAuthOpen(true);
    } else {
      setActiveTab(tab);
    }
  };

  // Auth Success Handler (Student or Admin)
  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      setActiveTab('admin');
      showNotification('success', `Welcome back, ${user.name}! Admin Portal active.`);
    } else {
      setActiveTab('student');
      showNotification('success', `Welcome back, ${user.name}! Form auto-filled with your profile.`);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('student');
    showNotification('success', 'Logged out successfully.');
  };

  // Admin Event Management Handlers
  const handleOpenCreateEvent = () => {
    setEditingEvent(null);
    setIsEventModalOpen(true);
  };

  const handleOpenEditEvent = (event) => {
    setEditingEvent(event);
    setIsEventModalOpen(true);
  };

  const handleSaveEvent = async (eventData, eventId, setModalError) => {
    try {
      const url = eventId ? `/api/events/${eventId}` : '/api/events/add';
      const method = eventId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData)
      });

      const data = await res.json();

      if (res.ok && data.status === 'success') {
        showNotification('success', data.message);
        setIsEventModalOpen(false);
        fetchEvents();
      } else {
        setModalError(data.message || 'Failed to save event.');
      }
    } catch (err) {
      console.error('Save event error:', err);
      setModalError('Network error while saving event.');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this department event?")) return;

    try {
      const res = await fetch(`/api/events/${eventId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.status === 'success') {
        showNotification('success', data.message);
        fetchEvents();
      } else {
        showNotification('error', data.message || 'Failed to delete event.');
      }
    } catch (err) {
      console.error('Delete event error:', err);
      showNotification('error', 'Error occurred while deleting event.');
    }
  };

  // Handle Event Selection
  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
  };

  // Handle Ticket Booking Submission
  const handleSubmitBooking = async (bookingData, setFormErrors) => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      });

      const data = await res.json();

      if (res.ok && data.status === 'success') {
        setBookingSummary(data.booking);
        showNotification('success', `Success! ${data.booking.tickets_booked} ticket(s) booked for ${data.booking.user_name}.`);

        setEvents((prevEvents) =>
          prevEvents.map((evt) =>
            evt.id === data.updated_event.id ? data.updated_event : evt
          )
        );

        setSelectedEvent(data.updated_event);
      } else {
        if (data.errors) {
          setFormErrors(data.errors);
        }
        showNotification('error', data.message || 'Booking failed. Please check inputs.');
      }
    } catch (err) {
      console.error('Booking submission error:', err);
      showNotification('error', 'An error occurred while processing your booking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Reset Server State
  const handleResetData = async () => {
    if (!window.confirm("Are you sure you want to reset all ticket counts, student profiles, and bookings to initial defaults?")) {
      return;
    }

    setIsResetting(true);
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      const data = await res.json();
      if (data.status === 'success') {
        setEvents(data.events);
        if (data.events.length > 0) {
          setSelectedEvent(data.events[0]);
        }
        setBookingSummary(null);
        showNotification('success', 'Portal data & ticket counts have been reset!');
      }
    } catch (err) {
      console.error('Reset error:', err);
      showNotification('error', 'Failed to reset server state.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="app-container">
      {/* Header Navigation Bar */}
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onResetData={handleResetData}
        isResetting={isResetting}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        activeTab={activeTab}
        onChangeTab={handleChangeTab}
      />

      {isLoadingEvents ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <i className="fas fa-circle-notch fa-spin" style={{ fontSize: '3rem', color: 'var(--primary)' }}></i>
          <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading Department Events...</p>
        </div>
      ) : activeTab === 'admin' && currentUser && currentUser.role === 'admin' ? (
        /* Admin Dashboard View */
        <AdminDashboard
          events={events}
          onRefreshEvents={fetchEvents}
          onOpenCreateEvent={handleOpenCreateEvent}
          onEditEvent={handleOpenEditEvent}
          onDeleteEvent={handleDeleteEvent}
          showToast={showNotification}
        />
      ) : activeTab === 'my-bookings' && currentUser ? (
        /* Student "My Tickets" Dashboard View */
        <MyBookings
          currentUser={currentUser}
          onViewReceipt={(booking) => setBookingSummary(booking)}
          onRefreshEvents={fetchEvents}
          showToast={showNotification}
        />
      ) : (
        /* Student / Faculty Event Browsing & Booking View */
        <main className="main-grid">
          <div className="left-column">
            <EventSelector
              events={events}
              selectedEvent={selectedEvent}
              onSelectEvent={handleSelectEvent}
            />

            <EventDetails event={selectedEvent} />
          </div>

          <div className="right-column">
            <BookingForm
              event={selectedEvent}
              onSubmitBooking={handleSubmitBooking}
              isSubmitting={isSubmitting}
              currentUser={currentUser}
            />
          </div>
        </main>
      )}

      {/* Booking Confirmation & Receipt Modal */}
      <BookingSummary
        booking={bookingSummary}
        onClose={() => setBookingSummary(null)}
      />

      {/* Unified Auth Modal (Student Login, Register, Admin Login) */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Admin Event Create/Edit Modal */}
      <EventModal
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        eventToEdit={editingEvent}
        onSaveEvent={handleSaveEvent}
      />

      {/* Toast Notification Alert */}
      <Notification
        notification={notification}
        onClose={() => setNotification(null)}
      />
    </div>
  );
};

// Render React App to DOM
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
