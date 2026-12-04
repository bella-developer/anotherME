import { useState, useEffect, useRef } from 'react';
import { createAdminEventSource, fetchOnlineUsers, fetchTopEngagers, fetchTopWriters } from '../services/adminService';

/**
 * useAdminLiveStream
 * Connects to the backend SSE admin stream and exposes the latest snapshot.
 *
 * @param {Object} params
 * @param {string} params.token - JWT access token
 * @returns {{ snapshot: Object|null, connected: boolean, error: any }}
 */
export function useAdminLiveStream({ token }) {
  const [snapshot, setSnapshot] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const pollTimerRef = useRef(null);
  const esRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    // Fallback polling when EventSource is not supported
    if (typeof EventSource === 'undefined') {
      const poll = async () => {
        try {
          const [onlineData, engagersData, writersData] = await Promise.all([
            fetchOnlineUsers(),
            fetchTopEngagers(),
            fetchTopWriters(),
          ]);
          setSnapshot({
            onlineUsers: onlineData.users || [],
            newUsers24h: 0,
            newPosts24h: 0,
            roomEngagement: [],
            topEngagers: engagersData.engagers || [],
            topWriters: writersData.writers || [],
            timestamp: new Date().toISOString(),
          });
          setConnected(true);
        } catch (err) {
          setError(err);
        }
      };

      poll();
      pollTimerRef.current = setInterval(poll, 15000);

      return () => {
        clearInterval(pollTimerRef.current);
      };
    }

    // Native SSE path
    const es = createAdminEventSource(token);
    esRef.current = es;

    es.addEventListener('connected', () => {
      setConnected(true);
      setError(null);
    });

    es.addEventListener('snapshot', (event) => {
      try {
        const data = JSON.parse(event.data);
        setSnapshot(data);
      } catch (_parseErr) {
        // Malformed JSON — ignore
      }
    });

    es.onerror = (err) => {
      setError(err);
      setConnected(false);
    };

    return () => {
      es.close();
      esRef.current = null;
    };
  }, [token]);

  return { snapshot, connected, error };
}

export default useAdminLiveStream;
