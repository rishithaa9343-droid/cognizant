const { useState } = React;

const AuthModal = ({ isOpen, onClose, onAuthSuccess }) => {
  const [authMode, setAuthMode] = useState('student-login'); // 'student-login' | 'student-register' | 'admin-login'
  
  // Student Login State
  const [studentEmail, setStudentEmail] = useState('ada.lovelace@univ.edu');
  const [studentPassword, setStudentPassword] = useState('student123');

  // Student Register State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regDept, setRegDept] = useState('Computer Science');
  const [regCategory, setRegCategory] = useState('Student');
  const [regRollNo, setRegRollNo] = useState('');

  // Admin Login State
  const [adminUsername, setAdminUsername] = useState('admin@campus.edu');
  const [adminPassword, setAdminPassword] = useState('admin123');

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  // Student Login Handler
  const handleStudentLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!studentEmail.trim() || !studentPassword.trim()) {
      setError('Please enter student email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/student-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: studentEmail.trim(), password: studentPassword.trim() })
      });

      const data = await res.json();
      if (res.ok && data.status === 'success') {
        onAuthSuccess(data.user);
        onClose();
      } else {
        setError(data.message || 'Invalid email or password.');
      }
    } catch (err) {
      console.error('Student login error:', err);
      setError('Network error during student login.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Student Registration Handler
  const handleStudentRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!regName.trim() || !regEmail.trim() || !regPassword.trim() || !regDept.trim()) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim(),
          password: regPassword.trim(),
          department: regDept.trim(),
          category: regCategory,
          roll_number: regRollNo.trim()
        })
      });

      const data = await res.json();
      if (res.ok && data.status === 'success') {
        onAuthSuccess(data.user);
        onClose();
      } else {
        setError(data.message || 'Registration failed.');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('Network error during registration.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Admin Login Handler
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!adminUsername.trim() || !adminPassword.trim()) {
      setError('Please enter admin username and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: adminUsername.trim(), password: adminPassword.trim() })
      });

      const data = await res.json();
      if (res.ok && data.status === 'success') {
        onAuthSuccess(data.user);
        onClose();
      } else {
        setError(data.message || 'Invalid admin credentials.');
      }
    } catch (err) {
      console.error('Admin login error:', err);
      setError('Network error during admin login.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="summary-ticket-card" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
        {/* Auth Header Tabs */}
        <div className="ticket-header" style={{
          background: authMode === 'admin-login'
            ? 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)'
            : 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
          paddingBottom: '16px'
        }}>
          <div className="success-icon" style={{ background: 'rgba(255, 255, 255, 0.2)' }}>
            <i className={`fas ${authMode === 'admin-login' ? 'fa-user-shield' : 'fa-user-graduate'}`}></i>
          </div>
          <h3>
            {authMode === 'student-login' && 'Student / Faculty Sign In'}
            {authMode === 'student-register' && 'Register New Account'}
            {authMode === 'admin-login' && 'Admin Portal Access'}
          </h3>

          {/* Mode Switcher Tabs */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '16px',
            background: 'rgba(0, 0, 0, 0.2)',
            padding: '4px',
            borderRadius: 'var(--radius-md)'
          }}>
            <button
              className={`tab-switch-btn ${authMode === 'student-login' ? 'active' : ''}`}
              onClick={() => { setAuthMode('student-login'); setError(''); }}
              style={{ fontSize: '0.8rem', padding: '6px 12px' }}
            >
              Sign In
            </button>
            <button
              className={`tab-switch-btn ${authMode === 'student-register' ? 'active' : ''}`}
              onClick={() => { setAuthMode('student-register'); setError(''); }}
              style={{ fontSize: '0.8rem', padding: '6px 12px' }}
            >
              Register
            </button>
            <button
              className={`tab-switch-btn ${authMode === 'admin-login' ? 'active' : ''}`}
              onClick={() => { setAuthMode('admin-login'); setError(''); }}
              style={{ fontSize: '0.8rem', padding: '6px 12px' }}
            >
              Admin
            </button>
          </div>
        </div>

        {/* Modal Form Body */}
        <div style={{ padding: '24px', maxHeight: '70vh', overflowY: 'auto' }}>
          {error && (
            <div className="error-text" style={{ padding: '10px', background: 'var(--danger-bg)', borderRadius: 'var(--radius-sm)', marginBottom: '16px' }}>
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}

          {/* 1. STUDENT LOGIN FORM */}
          {authMode === 'student-login' && (
            <form onSubmit={handleStudentLogin}>
              <div className="form-group">
                <label className="form-label">Student / Faculty Email</label>
                <input
                  type="email"
                  className="form-input"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="e.g. ada.lovelace@univ.edu"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={studentPassword}
                  onChange={(e) => setStudentPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              <div style={{
                fontSize: '0.78rem',
                background: 'var(--primary-light)',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '16px',
                color: 'var(--primary)'
              }}>
                <i className="fas fa-lightbulb" style={{ marginRight: '4px' }}></i>
                <strong>Demo Student:</strong> <code>ada.lovelace@univ.edu</code> | Pass: <code>student123</code>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-sign-in-alt"></i>} Sign In
                </button>
              </div>
            </form>
          )}

          {/* 2. STUDENT REGISTER FORM */}
          {authMode === 'student-register' && (
            <form onSubmit={handleStudentRegister}>
              <div className="form-group">
                <label className="form-label">Full Name <span className="req">*</span></label>
                <input
                  type="text"
                  className="form-input"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Jane Doe"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Email ID <span className="req">*</span></label>
                  <input
                    type="email"
                    className="form-input"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="jane.doe@univ.edu"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Password <span className="req">*</span></label>
                  <input
                    type="password"
                    className="form-input"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 4 chars"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Department <span className="req">*</span></label>
                  <input
                    type="text"
                    className="form-input"
                    value={regDept}
                    onChange={(e) => setRegDept(e.target.value)}
                    placeholder="e.g. Computer Science"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Role Category</label>
                  <select
                    className="form-select"
                    value={regCategory}
                    onChange={(e) => setRegCategory(e.target.value)}
                  >
                    <option value="Student">Student</option>
                    <option value="Faculty">Faculty</option>
                    <option value="Staff">Staff</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Student ID / Roll Number</label>
                <input
                  type="text"
                  className="form-input"
                  value={regRollNo}
                  onChange={(e) => setRegRollNo(e.target.value)}
                  placeholder="e.g. 2026-CS-402"
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-user-plus"></i>} Create Account
                </button>
              </div>
            </form>
          )}

          {/* 3. ADMIN LOGIN FORM */}
          {authMode === 'admin-login' && (
            <form onSubmit={handleAdminLogin}>
              <div className="form-group">
                <label className="form-label">Admin Username / Email</label>
                <input
                  type="text"
                  className="form-input"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="admin@campus.edu"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              <div style={{
                fontSize: '0.78rem',
                background: 'var(--primary-light)',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '16px',
                color: 'var(--primary)'
              }}>
                <i className="fas fa-shield-alt" style={{ marginRight: '4px' }}></i>
                <strong>Demo Admin:</strong> <code>admin@campus.edu</code> | Pass: <code>admin123</code>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-sign-in-alt"></i>} Admin Login
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

window.AuthModal = AuthModal;
