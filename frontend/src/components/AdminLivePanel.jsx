import { useState } from 'react';
import useAdminLiveStream from '../hooks/useAdminLiveStream';
import useAdminNotifications from '../hooks/useAdminNotifications';
import AdminNotificationPopup from './AdminNotificationPopup';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const ROOM_COLORS = {
  dark: '#B44A4A',
  fantasy: '#DB762E',
  philo: '#7771D9',
};

const SECTION_LABELS = {
  online: 'Online Now',
  rooms: 'Room Pulse',
  writers: 'Top Writers',
  engagers: 'Top Engagers',
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function timeAgo(isoString) {
  if (!isoString) return '—';
  const diff = Date.now() - new Date(isoString).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

/** Deterministic color from username string */
const AVATAR_PALETTE = ['#B44A4A', '#DB762E', '#7771D9', '#42B89A', '#6B6B9A', '#8B6A5A'];
function getUserColor(username) {
  if (!username) return AVATAR_PALETTE[0];
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SectionHeader({ label, open, onToggle }) {
  return (
    <button
      onClick={onToggle}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '6px 0 4px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        marginBottom: '6px',
      }}
    >
      <span
        style={{
          fontFamily: 'monospace',
          fontSize: '9px',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: '#928B91',
        }}
      >
        {label}
      </span>
      <span style={{ color: '#928B91', fontSize: '10px' }}>{open ? '▲' : '▼'}</span>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

/**
 * AdminLivePanel
 * Collapsible live admin panel showing SSE-driven real-time data.
 *
 * @param {Object} props
 * @param {string} props.token - JWT access token from Redux auth state
 */
function AdminLivePanel({ token }) {
  const { snapshot, connected, error } = useAdminLiveStream({ token });
  const { notifications, dismissNotification } = useAdminNotifications({ snapshot });

  // Section open/close state
  const [open, setOpen] = useState({
    online: true,
    rooms: true,
    writers: true,
    engagers: true,
  });

  const toggleSection = (key) =>
    setOpen((prev) => ({ ...prev, [key]: !prev[key] }));

  // Determine connection status badge
  const statusLabel = error ? '✗ ERROR' : connected ? '● LIVE' : '○ POLLING';
  const statusColor = error ? '#B44A4A' : connected ? '#42B89A' : '#DB762E';

  // Derived data with safe defaults
  const onlineUsers = snapshot?.onlineUsers?.slice(0, 10) || [];
  const roomEngagement = snapshot?.roomEngagement || [];
  const topWriters = snapshot?.topWriters?.slice(0, 5) || [];
  const topEngagers = snapshot?.topEngagers?.slice(0, 5) || [];

  const maxRoomPosts = Math.max(1, ...roomEngagement.map((r) => r.posts || 0));

  return (
    <>
      <div
        style={{
          background: 'rgba(10,10,18,0.96)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: '10px',
          maxWidth: '320px',
          fontFamily: 'monospace',
        }}
      >
        {/* Panel header */}
        <div
          style={{
            padding: '10px 12px 8px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              fontSize: '9px',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#928B91',
            }}
          >
            Live Admin
          </span>
          {/* Connection badge */}
          <span
            style={{
              fontSize: '9px',
              fontFamily: 'monospace',
              color: statusColor,
              letterSpacing: '0.08em',
            }}
          >
            {statusLabel}
          </span>
        </div>

        <div style={{ padding: '8px 12px' }}>

          {/* ── Online Now ── */}
          <SectionHeader
            label={`${SECTION_LABELS.online} ${onlineUsers.length > 0 ? `(${onlineUsers.length})` : ''}`}
            open={open.online}
            onToggle={() => toggleSection('online')}
          />
          {open.online && (
            <div style={{ marginBottom: '10px' }}>
              {onlineUsers.length === 0 ? (
                <div style={{ fontSize: '11px', color: '#928B91', padding: '2px 0' }}>
                  No users online
                </div>
              ) : (
                onlineUsers.map((u) => (
                  <div
                    key={u.username}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      padding: '3px 0',
                    }}
                  >
                    {/* Avatar initial circle */}
                    <div
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        background: getUserColor(u.username),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '9px',
                        color: '#fff',
                        flexShrink: 0,
                        fontFamily: 'monospace',
                      }}
                    >
                      {u.username[0]?.toUpperCase()}
                    </div>
                    <span style={{ fontSize: '11px', color: '#F5EFE9', flex: 1 }}>
                      {u.username}
                    </span>
                    <span style={{ fontSize: '10px', color: '#928B91' }}>
                      {timeAgo(u.lastActive)}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── Room Pulse ── */}
          <SectionHeader
            label={SECTION_LABELS.rooms}
            open={open.rooms}
            onToggle={() => toggleSection('rooms')}
          />
          {open.rooms && (
            <div style={{ marginBottom: '10px' }}>
              {['dark', 'fantasy', 'philo'].map((room) => {
                const data = roomEngagement.find((r) => r.room === room);
                const posts = data?.posts || 0;
                const pct = Math.round((posts / maxRoomPosts) * 100);
                return (
                  <div key={room} style={{ marginBottom: '5px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        marginBottom: '2px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '9px',
                          letterSpacing: '0.12em',
                          textTransform: 'uppercase',
                          color: ROOM_COLORS[room],
                          width: '48px',
                          flexShrink: 0,
                        }}
                      >
                        {room}
                      </span>
                      <div
                        style={{
                          flex: 1,
                          height: '5px',
                          background: 'rgba(255,255,255,0.06)',
                          borderRadius: '3px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            background: ROOM_COLORS[room],
                            borderRadius: '3px',
                            transition: 'width 0.5s ease',
                          }}
                        />
                      </div>
                      <span style={{ fontSize: '10px', color: '#928B91', width: '24px', textAlign: 'right' }}>
                        {posts}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Top Writers ── */}
          <SectionHeader
            label={SECTION_LABELS.writers}
            open={open.writers}
            onToggle={() => toggleSection('writers')}
          />
          {open.writers && (
            <div style={{ marginBottom: '10px' }}>
              {topWriters.length === 0 ? (
                <div style={{ fontSize: '11px', color: '#928B91', padding: '2px 0' }}>
                  No data yet
                </div>
              ) : (
                topWriters.map((w, idx) => (
                  <div
                    key={w.username}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      padding: '3px 0',
                    }}
                  >
                    <span style={{ fontSize: '10px', color: '#928B91', width: '14px' }}>
                      {idx + 1}
                    </span>
                    <span style={{ fontSize: '11px', color: '#F5EFE9', flex: 1 }}>
                      {w.username}
                    </span>
                    <span
                      style={{
                        fontSize: '10px',
                        color: '#928B91',
                        background: 'rgba(255,255,255,0.06)',
                        borderRadius: '4px',
                        padding: '1px 5px',
                      }}
                    >
                      {w.postCount}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── Top Engagers ── */}
          <SectionHeader
            label={SECTION_LABELS.engagers}
            open={open.engagers}
            onToggle={() => toggleSection('engagers')}
          />
          {open.engagers && (
            <div style={{ marginBottom: '4px' }}>
              {topEngagers.length === 0 ? (
                <div style={{ fontSize: '11px', color: '#928B91', padding: '2px 0' }}>
                  No data yet
                </div>
              ) : (
                topEngagers.map((e, idx) => (
                  <div
                    key={e.username}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      padding: '3px 0',
                    }}
                  >
                    <span style={{ fontSize: '10px', color: '#928B91', width: '14px' }}>
                      {idx + 1}
                    </span>
                    <span style={{ fontSize: '11px', color: '#F5EFE9', flex: 1 }}>
                      {e.username}
                    </span>
                    <span
                      style={{
                        fontSize: '10px',
                        color: '#42B89A',
                        background: 'rgba(66,184,154,0.1)',
                        borderRadius: '4px',
                        padding: '1px 5px',
                      }}
                    >
                      {e.totalEngagement}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

        </div>
      </div>

      {/* Notification popup — fixed position, rendered outside panel flow */}
      <AdminNotificationPopup
        notifications={notifications}
        onDismiss={dismissNotification}
      />
    </>
  );
}

export default AdminLivePanel;
