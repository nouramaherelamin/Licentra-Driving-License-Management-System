import { useEffect, useState } from 'react';

let toastListener = null;

export function showToast(message, type = 'info') {
  if (toastListener) {
    toastListener({ id: Date.now() + Math.random(), message, type });
  } else {
    console.log(`[Toast ${type}]: ${message}`);
  }
}

if (typeof window !== 'undefined') {
  window.showToast = showToast;
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    toastListener = (toast) => {
      setToasts((prev) => [...prev, toast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== toast.id));
      }, 4200);
    };
    return () => {
      toastListener = null;
    };
  }, []);

  if (!toasts.length) return null;

  const iconFor = (type) => {
    switch (type) {
      case 'success':
        return 'bi-check-circle-fill text-success';
      case 'danger':
      case 'error':
        return 'bi-x-circle-fill text-danger';
      case 'warning':
        return 'bi-exclamation-triangle-fill text-warning';
      default:
        return 'bi-info-circle-fill text-primary';
    }
  };

  return (
    <div
      className="licentra-toast-container position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 'var(--z-toast, 9999)', maxWidth: '380px' }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast show align-items-center border-0 shadow-lg mb-2 licentra-toast-animate"
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
        >
          <div className="d-flex align-items-center p-3">
            <i className={`bi ${iconFor(t.type)} fs-5 me-2 flex-shrink-0`} />
            <div className="toast-body p-0 me-2 small fw-medium">{t.message}</div>
            <button
              type="button"
              className="btn-close ms-auto"
              aria-label="Close"
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
