import { useState, useEffect, useRef, useCallback } from 'react';
import { createAdminEventSource, fetchOnlineUsers, fetchTopEngagers, fetchTopWriters } from '../services/adminService';

/**
 * useAdminLiveStream
 * Connects to the backend SSE admin stream and exposes the latest snapshot.
 *
 * Resilience behaviour:
 *  - If EventSource errors out (e.g. server down), it backs off exponentially
 *    starting at 5 s, doubling each attempt up to a 60 s ceiling, then stops
 *    retrying after MAX_RETRIES attempts. This prevents console floods when
 *    the backend isn't running.
 *  - Falls back to REST polling when EventSource is unsupported.
 *  - Does nothing at all when no token is available.
 *
 * @param {Object} params
 * @param {string} [params.token] - JWT access token (optional; falls back to localStorage)
 * @returns {{ snapshot: Object|null, connected: boolean, error: any }}
 */

const BASE_BACKOFF_MS = 5000;
const MAX_BACKOFF_MS = 60000;
const MAX_RETRIES = 6;

export function useAdminLiveStream({ token: tokenProp } = {}) {
  const [snapshot, setSnapshot] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);

  const pollTimerRef = useRef(null);
  const retryTimerRef = useRef(null);
  const retryCount = useRef(0);
  const isMounted = useRef(true);

  // Resolve token: prop → localStorage fallback
  const resolveToken = useCallback(() => {
    return tokenProp || localStorage.getItem('accessToken') || null;
  }, [tokenProp]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    const token = resolveToken();
    if (!token) return; // No token — stay idle

    // ── Fallback: polling when EventSource is unavailable ──────────────────
    if (typeof EventSource === 'undefined') {
      const poll = async () => {
        try {
          const [onlineData, engagersData, writersData] = await Promise.all([
            fetchOnlineUsers(),
            fetchTopEngagers(),
            fetchTopWriters(),
          ]);
          if (!isMounted.current) return;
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
          setError(null);
        } catch (err) {
          if (!isMounted.current) return;
          setError(err);
          setConnected(false);
        }
      };

      poll();
      pollTimerRef.current = setInterval(poll, 15000);
      return () => clearInterval(pollTimerRef.current);
    }

    // ── Native SSE path ─────────────────────────────────────────────────────
    let es = null;

    const connect = () => {
      if (!isMounted.current) return;

      const currentToken = resolveToken();
      if (!currentToken) return;

      es = createAdminEventSource(currentToken);

      es.addEventListener('connected', () => {
        if (!isMounted.current) return;
        setConnected(true);
        setError(null);
        retryCount.current = 0; // Reset backoff on successful connect
      });

      es.addEventListener('snapshot', (event) => {
        if (!isMounted.current) return;
        try {
          setSnapshot(JSON.parse(event.data));
        } catch (_) {
          // Malformed JSON — ignore
        }
      });

      es.onerror = () => {
        if (!isMounted.current) return;
        setConnected(false);

        // Close the broken connection immediately
        try { es.close(); } catch (_) {}

        if (retryCount.current >= MAX_RETRIES) {
          // Give up — set a permanent error so the UI shows ✗ ERROR
          setError(new Error(
            `SSE connection failed after ${MAX_RETRIES} attempts. ` +
            `Check that the backend server is running.`
          ));
          return;
        }

        // Exponential backoff
        const delay = Math.min(
          BASE_BACKOFF_MS * Math.pow(2, retryCount.current),
          MAX_BACKOFF_MS
        );
        retryCount.current += 1;

        setError(new Error(`SSE disconnected. Retrying in ${Math.round(delay / 1000)}s… (attempt ${retryCount.current}/${MAX_RETRIES})`));

        retryTimerRef.current = setTimeout(connect, delay);
      };
    };

    connect();

    return () => {
      clearTimeout(retryTimerRef.current);
      if (es) {
        try { es.close(); } catch (_) {}
      }
    };
  }, [resolveToken]);

  return { snapshot, connected, error };
}

export default useAdminLiveStream;
