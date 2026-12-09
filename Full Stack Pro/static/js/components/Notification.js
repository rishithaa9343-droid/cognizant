const Notification = ({ notification, onClose }) => {
  if (!notification) return null;

  return (
    <div className="toast-container">
      <div className={`toast toast-${notification.type}`}>
        <i className={`fas ${notification.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}`}></i>
        <span>{notification.message}</span>
        <button className="toast-close" onClick={onClose}>
          <i className="fas fa-times"></i>
        </button>
      </div>
    </div>
  );
};

window.Notification = Notification;
