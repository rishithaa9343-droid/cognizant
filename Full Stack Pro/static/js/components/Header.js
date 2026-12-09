const Header = ({ theme, onToggleTheme, onResetData, isResetting, currentUser, onOpenAuth, onLogout, activeTab, onChangeTab }) => {
  const isStudentLoggedIn = currentUser && currentUser.role === 'student';
  const isAdminLoggedIn = currentUser && currentUser.role === 'admin';

  return (
    <header className="app-header glass-card">
      <div className="brand-wrapper">
        <div className="brand-icon">
          <i className="fas fa-ticket-alt"></i>
        </div>
        <div className="brand-title">
          <h1>CampusPass</h1>
          <p>Internal Department Event Ticket Booking Portal</p>
        </div>
      </div>

      <div className="header-actions">
        {/* Navigation Tabs */}
        <div className="view-mode-tabs" style={{ display: 'flex', gap: '4px', background: 'var(--input-bg)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--card-border)' }}>
          <button
            className={`tab-switch-btn ${activeTab === 'student' ? 'active' : ''}`}
            onClick={() => onChangeTab('student')}
          >
            <i className="fas fa-calendar-alt"></i> Browse Events
          </button>

          {isStudentLoggedIn && (
            <button
              className={`tab-switch-btn ${activeTab === 'my-bookings' ? 'active' : ''}`}
              onClick={() => onChangeTab('my-bookings')}
            >
              <i className="fas fa-ticket-alt"></i> My Tickets
            </button>
          )}

          <button
            className={`tab-switch-btn ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => onChangeTab('admin')}
          >
            <i className="fas fa-user-shield"></i> Admin Portal
          </button>
        </div>

        {/* Reset Portal Button */}
        <button 
          className="btn-secondary" 
          onClick={onResetData} 
          disabled={isResetting}
          title="Reset ticket availability & bookings"
        >
          <i className={`fas fa-sync-alt ${isResetting ? 'fa-spin' : ''}`}></i>
          Reset Portal
        </button>

        {/* Theme Toggle */}
        <button 
          className="theme-toggle-btn" 
          onClick={onToggleTheme} 
          title="Toggle Dark/Light Mode"
        >
          <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
        </button>

        {/* Profile Chip & Login/Logout Action */}
        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className={`badge ${isAdminLoggedIn ? 'badge-success' : 'badge-category'}`} style={{ padding: '6px 12px' }}>
              <i className={`fas ${isAdminLoggedIn ? 'fa-check-shield' : 'fa-user-graduate'}`}></i>
              {currentUser.name} ({currentUser.role === 'admin' ? 'Admin' : currentUser.category || 'Student'})
            </span>
            <button className="btn-secondary" onClick={onLogout} title="Sign Out">
              <i className="fas fa-sign-out-alt"></i> Logout
            </button>
          </div>
        ) : (
          <button className="btn-primary" onClick={onOpenAuth} style={{ padding: '10px 16px', fontSize: '0.9rem' }}>
            <i className="fas fa-user-circle"></i> Sign In / Register
          </button>
        )}
      </div>
    </header>
  );
};

window.Header = Header;
