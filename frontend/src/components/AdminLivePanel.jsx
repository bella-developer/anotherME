import { useState, useEffect, useRef } from 'react';
import useAdminLiveStream from '../hooks/useAdminLiveStream';
import useAdminNotifications from '../hooks/useAdminNotifications';
import AdminNotificationPopup from './AdminNotificationPopup';

// ─── Room colours ────────────────────────────────────────────────────────────
const ROOM_COLORS = { dark: '#B44A4A', fantasy: '#DB762E', philo: '#7771D9' };

// ─── Shared style tokens ─────────────────────────────────────────────────────
const CARD = {
  background: 'rgba(10,10,18,0.96)',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: '10px',
  fontFamily: 'monospace',
  padding: '14px',
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
};

const CARD_HEADER = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  borderBottom: '1px solid rgba(255,255,255,0.05)',
  paddingBottom: '8px',
};

const LABEL = {
  fontSize: '9px',
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: '#928B91',
};

const VALUE_SM = {
  fontSize: '11px',
  color: '#F5EFE9',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function timeAgo(isoString) {
  if (!isoString) return '—';
  const diff = Date.now() - new Date(isoString).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 5)  return 'just now';
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}

const AVATAR_PALETTE = ['#B44A4A','#DB762E','#7771D9','#42B89A','#6B6B9A','#8B6A5A'];
function userColor(username) {
  if (!username) return AVATAR_PALETTE[0];
  let h = 0;
  for (let i = 0; i < username.length; i++) h = username.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_PALETTE[Math.abs(h) % AVATAR_PALETTE.length];
}

// Forces re-render every second so time-ago strings stay fresh
function useTicker() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);
}

// ─── Sub-cards ────────────────────────────────────────────────────────────────

/** Card 1 — Online Users + Recently Left */
function OnlineUsersCard({ onlineUsers = [], recentlyOffline = [], connected, error }) {
  useTicker(); // re-render every second so timestamps stay live

  const statusLabel = error ? '✗ ERROR' : connected ? '● LIVE' : '○ POLLING';
  const statusColor = error ? '#B44A4A' : connected ? '#42B89A' : '#DB762E';

  return (
    <div style={CARD}>
      <div style={CARD_HEADER}>
        <span style={LABEL}>Online Users</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* count badge */}
          <span style={{
            fontSize: '10px', fontFamily: 'monospace', fontWeight: 700,
            color: '#42B89A',
            background: 'rgba(66,184,154,0.12)',
            borderRadius: '10px', padding: '1px 7px',
          }}>
            {onlineUsers.length} online
          </span>
          <span style={{ fontSize: '9px', color: statusColor, fontFamily: 'monospace' }}>
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Online list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {onlineUsers.length === 0 && (
          <span style={{ ...VALUE_SM, color: '#928B91' }}>No users online</span>
        )}
        {onlineUsers.map(u => (
          <div key={u.username} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            {/* Avatar */}
            <div style={{
              width: 20, height: 20, borderRadius: '50%',
              background: userColor(u.username),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '9px', color: '#fff', flexShrink: 0, fontWeight: 700,
            }}>
              {u.username[0]?.toUpperCase()}
            </div>
            <span style={{ ...VALUE_SM, flex: 1, fontSize: '11px' }}>{u.username}</span>
            {/* Pulsing green dot */}
            <span style={{
              width: 7, height: 7, borderRadius: '50%',
              background: '#42B89A',
              boxShadow: '0 0 0 0 rgba(66,184,154,0.6)',
              animation: 'adminPulse 1.4s ease-in-out infinite',
              flexShrink: 0,
            }} />
            <span style={{ fontSize: '10px', color: '#42B89A', minWidth: 44, textAlign: 'right' }}>
              {timeAgo(u.lastActive)}
            </span>
          </div>
        ))}
      </div>

      {/* Recently offline divider */}
      {recentlyOffline.length > 0 && (
        <>
          <div style={{
            borderTop: '1px solid rgba(255,255,255,0.05)',
            paddingTop: '8px',
          }}>
            <span style={{ ...LABEL, fontSize: '8px' }}>Recently left</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {recentlyOffline.map(u => (
              <div key={u.username} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <div style={{
                  width: 18, height: 18, borderRadius: '50%',
                  background: 'rgba(146,139,145,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '8px', color: '#928B91', flexShrink: 0,
                }}>
                  {u.username[0]?.toUpperCase()}
                </div>
                <span style={{ fontSize: '11px', color: '#928B91', flex: 1 }}>{u.username}</span>
                {/* Grey dot — offline */}
                <span style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: '#928B91', flexShrink: 0,
                }} />
                <span style={{ fontSize: '10px', color: '#928B91', minWidth: 44, textAlign: 'right' }}>
                  {timeAgo(u.lastActive)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      <style>{`
        @keyframes adminPulse {
          0%   { box-shadow: 0 0 0 0 rgba(66,184,154,0.6); }
          70%  { box-shadow: 0 0 0 5px rgba(66,184,154,0); }
          100% { box-shadow: 0 0 0 0 rgba(66,184,154,0); }
        }
      `}</style>
    </div>
  );
}

/** Card 2 — Room Pulse */
function RoomPulseCard({ roomEngagement = [] }) {
  const maxPosts = Math.max(1, ...roomEngagement.map(r => r.posts || 0));
  const totalPosts = roomEngagement.reduce((s, r) => s + (r.posts || 0), 0);
  const totalComments = roomEngagement.reduce((s, r) => s + (r.comments || 0), 0);

  return (
    <div style={CARD}>
      <div style={CARD_HEADER}>
        <span style={LABEL}>Room Pulse</span>
        <span style={{ fontSize: '10px', color: '#928B91' }}>
          {totalPosts}p · {totalComments}c
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {['dark','fantasy','philo'].map(room => {
          const data = roomEngagement.find(r => r.room === room) || { posts: 0, comments: 0 };
          const pct = Math.round((data.posts / maxPosts) * 100);
          const color = ROOM_COLORS[room];
          return (
            <div key={room}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span style={{
                  fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase',
                  color, width: 46, flexShrink: 0,
                }}>
                  {room}
                </span>
                <div style={{
                  flex: 1, height: 6, background: 'rgba(255,255,255,0.06)',
                  borderRadius: 3, overflow: 'hidden',
                }}>
                  <div style={{
                    width: `${pct}%`, height: '100%',
                    background: `linear-gradient(90deg, ${color}99, ${color})`,
                    borderRadius: 3,
                    transition: 'width 0.5s ease',
                  }} />
                </div>
                <span style={{ fontSize: '10px', color, width: 20, textAlign: 'right', fontWeight: 700 }}>
                  {data.posts}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', paddingLeft: 52 }}>
                <span style={{ fontSize: '9px', color: '#928B91' }}>
                  <span style={{ color }}>↑</span> {data.posts} posts
                </span>
                <span style={{ fontSize: '9px', color: '#928B91' }}>
                  <span style={{ color: '#928B91' }}>💬</span> {data.comments} replies
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Card 3 — Top Writers */
function TopWritersCard({ topWriters = [] }) {
  const max = Math.max(1, ...topWriters.map(w => w.postCount));
  return (
    <div style={CARD}>
      <div style={CARD_HEADER}>
        <span style={LABEL}>Top Writers</span>
        <span style={{ fontSize: '9px', color: '#928B91' }}>last 7d</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {topWriters.length === 0 && (
          <span style={{ ...VALUE_SM, color: '#928B91' }}>No data yet</span>
        )}
        {topWriters.map((w, i) => (
          <div key={w.username} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ fontSize: '10px', color: '#928B91', width: 14 }}>{i + 1}</span>
            <div style={{
              width: 18, height: 18, borderRadius: '50%',
              background: userColor(w.username),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '8px', color: '#fff', flexShrink: 0, fontWeight: 700,
            }}>
              {w.username[0]?.toUpperCase()}
            </div>
            <span style={{ ...VALUE_SM, flex: 1 }}>{w.username}</span>
            {/* mini bar */}
            <div style={{ width: 36, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{
                width: `${Math.round((w.postCount / max) * 100)}%`, height: '100%',
                background: '#7771D9', borderRadius: 2,
                transition: 'width 0.4s ease',
              }} />
            </div>
            <span style={{
              fontSize: '10px', color: '#7771D9',
              background: 'rgba(119,113,217,0.12)',
              borderRadius: 4, padding: '1px 5px', minWidth: 20, textAlign: 'center',
            }}>
              {w.postCount}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Card 4 — Top Engagers */
function TopEngagersCard({ topEngagers = [] }) {
  const max = Math.max(1, ...topEngagers.map(e => e.totalEngagement));
  return (
    <div style={CARD}>
      <div style={CARD_HEADER}>
        <span style={LABEL}>Top Engagers</span>
        <span style={{ fontSize: '9px', color: '#928B91' }}>last 24h</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {topEngagers.length === 0 && (
          <span style={{ ...VALUE_SM, color: '#928B91' }}>No data yet</span>
        )}
        {topEngagers.map((e, i) => (
          <div key={e.username} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ fontSize: '10px', color: '#928B91', width: 14 }}>{i + 1}</span>
            <div style={{
              width: 18, height: 18, borderRadius: '50%',
              background: userColor(e.username),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '8px', color: '#fff', flexShrink: 0, fontWeight: 700,
            }}>
              {e.username[0]?.toUpperCase()}
            </div>
            <span style={{ ...VALUE_SM, flex: 1 }}>{e.username}</span>
            {/* mini breakdown */}
            <span style={{ fontSize: '9px', color: '#928B91' }}>
              {e.postCount}p·{e.commentCount}c
            </span>
            {/* mini bar */}
            <div style={{ width: 36, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{
                width: `${Math.round((e.totalEngagement / max) * 100)}%`, height: '100%',
                background: '#42B89A', borderRadius: 2,
                transition: 'width 0.4s ease',
              }} />
            </div>
            <span style={{
              fontSize: '10px', color: '#42B89A',
              background: 'rgba(66,184,154,0.12)',
              borderRadius: 4, padding: '1px 5px', minWidth: 20, textAlign: 'center',
              fontWeight: 700,
            }}>
              {e.totalEngagement}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

/**
 * AdminLivePanel
 * 4-card grid with real-time SSE data: Online Users, Room Pulse,
 * Top Writers, Top Engagers.
 *
 * @param {{ token: string }} props
 */
function AdminLivePanel({ token }) {
  const { snapshot, connected, error } = useAdminLiveStream({ token });
  const { notifications, dismissNotification } = useAdminNotifications({ snapshot });

  const onlineUsers    = snapshot?.onlineUsers    || [];
  const recentlyOffline = snapshot?.recentlyOffline || [];
  const roomEngagement = snapshot?.roomEngagement  || [];
  const topWriters     = snapshot?.topWriters      || [];
  const topEngagers    = snapshot?.topEngagers      || [];

  return (
    <>
      {/* 4-column responsive grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '12px',
        width: '100%',
      }}>
        <OnlineUsersCard
          onlineUsers={onlineUsers}
          recentlyOffline={recentlyOffline}
          connected={connected}
          error={error}
        />
        <RoomPulseCard roomEngagement={roomEngagement} />
        <TopWritersCard topWriters={topWriters} />
        <TopEngagersCard topEngagers={topEngagers} />
      </div>

      <AdminNotificationPopup
        notifications={notifications}
        onDismiss={dismissNotification}
      />
    </>
  );
}

export default AdminLivePanel;
