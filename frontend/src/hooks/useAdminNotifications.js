import { useState, useEffect, useRef } from 'react';

/**
 * useAdminNotifications
 * Compares consecutive snapshots from the SSE stream and fires
 * notification objects when notable changes are detected.
 *
 * @param {Object} params
 * @param {Object|null} params.snapshot - Latest snapshot from useAdminLiveStream
 * @returns {{ notifications: Array, dismissNotification: Function }}
 */
export function useAdminNotifications({ snapshot }) {
  const [notifications, setNotifications] = useState([]);
  const prevSnapshotRef = useRef(null);

  useEffect(() => {
    if (!snapshot) return;

    const prev = prevSnapshotRef.current;
    const newNotifs = [];

    if (prev) {
      // New user joined
      if ((snapshot.newUsers24h ?? 0) > (prev.newUsers24h ?? 0)) {
        newNotifs.push({
          id: Date.now() + Math.random(),
          type: 'new_user',
          message: 'New user joined',
          timestamp: new Date().toISOString(),
        });
      }

      // New posts published
      const postDelta = (snapshot.newPosts24h ?? 0) - (prev.newPosts24h ?? 0);
      if (postDelta >= 1) {
        newNotifs.push({
          id: Date.now() + Math.random(),
          type: 'new_post',
          message: `+${postDelta} new post${postDelta === 1 ? '' : 's'} published`,
          timestamp: new Date().toISOString(),
        });
      }

      // Room spike: a room gained ≥3 posts since last snapshot
      const prevRoomMap = Object.fromEntries(
        (prev.roomEngagement || []).map((r) => [r.room, r.posts ?? 0])
      );
      for (const roomData of snapshot.roomEngagement || []) {
        const prevPosts = prevRoomMap[roomData.room] ?? 0;
        const delta = (roomData.posts ?? 0) - prevPosts;
        if (delta >= 3) {
          newNotifs.push({
            id: Date.now() + Math.random(),
            type: 'room_spike',
            message: `${roomData.room} room is spiking — +${delta} posts`,
            timestamp: new Date().toISOString(),
          });
        }
      }
    }

    prevSnapshotRef.current = snapshot;

    if (newNotifs.length > 0) {
      setNotifications((prev) => {
        const combined = [...newNotifs, ...prev];
        // Keep at most 20
        return combined.slice(0, 20);
      });
    }
  }, [snapshot]);

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return { notifications, dismissNotification };
}

export default useAdminNotifications;
