const { useState } = React;

const LoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [username, setUsername] = useState('admin@campus.edu');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please enter both username/email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() })
      });

      const data = await res.json();

      if (res.ok && data.status === 'success') {
        onLoginSuccess(data.user);
        onClose();
      } else {
        setError(data.message || 'Invalid username or password.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Network error during login request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="summary-ticket-card" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
        <div className="ticket-header" style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)' }}>
          <div className="success-icon" style={{ background: 'rgba(255, 255, 255, 0.2)' }}>
            <i className="fas fa-user-shield"></i>
          </div>
          <h3>Admin Authentication</h3>
          <p>Login to manage events, ticket quotas, and attendee bookings</p>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
          {error && (
            <div className="error-text" style={{ padding: '10px', background: 'var(--danger-bg)', borderRadius: 'var(--radius-sm)', marginBottom: '16px' }}>
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Admin Username / Email</label>
            <input
              type="text"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. admin@campus.edu"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div style={{
            fontSize: '0.8rem',
            background: 'var(--primary-light)',
            padding: '10px 14px',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '20px',
            color: 'var(--primary)',
            lineHeight: '1.4'
          }}>
            <i className="fas fa-info-circle" style={{ marginRight: '6px' }}></i>
            <strong>Demo Credentials:</strong><br/>
            Username: <code>admin@campus.edu</code> | Password: <code>admin123</code>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-sign-in-alt"></i>} Login as Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

window.LoginModal = LoginModal;
