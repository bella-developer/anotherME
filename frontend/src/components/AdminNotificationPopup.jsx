import { useState, useEffect, useRef } from 'react';

/**
 * AdminNotificationPopup
 * Fixed top-right toast notifications for the admin live stream.
 *
 * @param {Object}   props
 * @param {Array}    props.notifications - [{ id, type, message, timestamp }]
 * @param {Function} props.onDismiss     - Called with notification id to remove it
 */
function AdminNotificationPopup({ notifications = [], onDismiss }) {
  // Show at most 5 at once (oldest first → newest at top)
  const visible = notifications.slice(0, 5);

  return (
    <div
      style={{
        position: 'fixed',
        top: '16px',
        right: '16px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        pointerEvents: 'none',
      }}
    >
      {visible.map((notif) => (
        <NotifCard key={notif.id} notif={notif} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

// Dot color per notification type
const DOT_COLORS = {
  new_user: '#42B89A',
  new_post: '#DB762E',
  room_spike: '#B44A4A',
};

function timeAgo(isoString) {
  const diff = Date.now() - new Date(isoString).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

function NotifCard({ notif, onDismiss }) {
  // Start invisible so the enter transition fires on first paint
  const [entered, setEntered] = useState(false);
  const timerRef = useRef(null);
  const dismissTimer = useRef(null);

  // Trigger entry animation on next frame
  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Auto-dismiss after 8 s
  useEffect(() => {
    timerRef.current = setTimeout(() => {
      setEntered(false);
      // Allow CSS transition (~300 ms) to finish before removing from state
      dismissTimer.current = setTimeout(() => onDismiss(notif.id), 320);
    }, 8000);

    return () => {
      clearTimeout(timerRef.current);
      clearTimeout(dismissTimer.current);
    };
  }, [notif.id, onDismiss]);

  const handleDismiss = () => {
    clearTimeout(timerRef.current);
    setEntered(false);
    dismissTimer.current = setTimeout(() => onDismiss(notif.id), 320);
  };

  const dotColor = DOT_COLORS[notif.type] || '#8b949e';

  return (
    <div
      style={{
        background: 'rgba(14,14,22,0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '8px',
        padding: '8px 10px',
        minWidth: '220px',
        maxWidth: '280px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '7px',
        pointerEvents: 'all',
        // Slide in from right
        transform: entered ? 'translateX(0)' : 'translateX(calc(100% + 24px))',
        opacity: entered ? 1 : 0,
        transition: 'transform 0.28s cubic-bezier(0.22,1,0.36,1), opacity 0.28s ease',
      }}
    >
      {/* Colored dot */}
      <span
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          background: dotColor,
          flexShrink: 0,
          marginTop: '3px',
        }}
      />

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: '11px',
            fontFamily: 'monospace',
            color: '#F5EFE9',
            lineHeight: 1.4,
            wordBreak: 'break-word',
          }}
        >
          {notif.message}
        </div>
        <div
          style={{
            fontSize: '10px',
            fontFamily: 'monospace',
            color: '#928B91',
            marginTop: '2px',
          }}
        >
          {timeAgo(notif.timestamp)}
        </div>
      </div>

      {/* Dismiss button */}
      <button
        onClick={handleDismiss}
        style={{
          background: 'none',
          border: 'none',
          color: '#928B91',
          cursor: 'pointer',
          fontSize: '11px',
          lineHeight: 1,
          padding: '0 2px',
          flexShrink: 0,
        }}
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  );
}

export default AdminNotificationPopup;
