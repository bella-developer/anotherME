import apiClient from './api';

/**
 * Fetch admin statistics
 * @returns {Promise<Object>} Statistics data
 */
export const fetchStatistics = async () => {
  try {
    const response = await apiClient.get('/admin/stats');
    
    if (!response.data?.data) {
      throw new Error('Invalid response structure from server');
    }

    return response.data.data;
  } catch (error) {
    throw {
      message: error.response?.data?.message || error.message || 'Failed to fetch statistics',
      code: error.response?.data?.code || error.code || 'FETCH_STATS_ERROR',
      status: error.response?.status || error.status || 0,
    };
  }
};

/**
 * Fetch detailed user list
 * @returns {Promise<Object>} User details
 */
export const fetchDetailedUsers = async () => {
  try {
    const response = await apiClient.get('/admin/users');
    
    if (!response.data?.data) {
      throw new Error('Invalid response structure from server');
    }

    return response.data.data;
  } catch (error) {
    throw {
      message: error.response?.data?.message || error.message || 'Failed to fetch user details',
      code: error.response?.data?.code || error.code || 'FETCH_USERS_ERROR',
      status: error.response?.status || error.status || 0,
    };
  }
};

/**
 * Fetch detailed post list
 * @returns {Promise<Object>} Post details
 */
export const fetchDetailedPosts = async () => {
  try {
    const response = await apiClient.get('/admin/posts');
    
    if (!response.data?.data) {
      throw new Error('Invalid response structure from server');
    }

    return response.data.data;
  } catch (error) {
    throw {
      message: error.response?.data?.message || error.message || 'Failed to fetch post details',
      code: error.response?.data?.code || error.code || 'FETCH_POSTS_ERROR',
      status: error.response?.status || error.status || 0,
    };
  }
};

/**
 * Fetch detailed circle list
 * @returns {Promise<Object>} Circle details
 */
export const fetchDetailedCircles = async () => {
  try {
    const response = await apiClient.get('/admin/circles');
    
    if (!response.data?.data) {
      throw new Error('Invalid response structure from server');
    }

    return response.data.data;
  } catch (error) {
    throw {
      message: error.response?.data?.message || error.message || 'Failed to fetch circle details',
      code: error.response?.data?.code || error.code || 'FETCH_CIRCLES_ERROR',
      status: error.response?.status || error.status || 0,
    };
  }
};

/**
 * Fetch users currently online (active in last 5 minutes)
 * @returns {Promise<Object>} { users, count, timestamp }
 */
export const fetchOnlineUsers = async () => {
  try {
    const response = await apiClient.get('/admin/online-users');

    if (!response.data?.data) {
      throw new Error('Invalid response structure from server');
    }

    return response.data.data;
  } catch (error) {
    throw {
      message: error.response?.data?.message || error.message || 'Failed to fetch online users',
      code: error.response?.data?.code || error.code || 'FETCH_ONLINE_USERS_ERROR',
      status: error.response?.status || error.status || 0,
    };
  }
};

/**
 * Fetch top engagers (by post + comment count) in the last 24 h
 * @returns {Promise<Object>} { engagers, timestamp }
 */
export const fetchTopEngagers = async () => {
  try {
    const response = await apiClient.get('/admin/top-engagers');

    if (!response.data?.data) {
      throw new Error('Invalid response structure from server');
    }

    return response.data.data;
  } catch (error) {
    throw {
      message: error.response?.data?.message || error.message || 'Failed to fetch top engagers',
      code: error.response?.data?.code || error.code || 'FETCH_TOP_ENGAGERS_ERROR',
      status: error.response?.status || error.status || 0,
    };
  }
};

/**
 * Fetch top writers (by post count) in the last 7 days
 * @returns {Promise<Object>} { writers, timestamp }
 */
export const fetchTopWriters = async () => {
  try {
    const response = await apiClient.get('/admin/top-writers');

    if (!response.data?.data) {
      throw new Error('Invalid response structure from server');
    }

    return response.data.data;
  } catch (error) {
    throw {
      message: error.response?.data?.message || error.message || 'Failed to fetch top writers',
      code: error.response?.data?.code || error.code || 'FETCH_TOP_WRITERS_ERROR',
      status: error.response?.status || error.status || 0,
    };
  }
};

/**
 * Create an EventSource connected to the admin SSE live stream.
 * Uses the same URL pattern as the rest of the app — VITE_API_URL env var
 * when deployed, falling back to the known Render backend URL.
 *
 * EventSource cannot set custom headers, so the JWT is passed as ?token=
 *
 * @param {string} token - JWT access token
 * @returns {EventSource}
 */
export function createAdminEventSource(token) {
  const base = (import.meta.env.VITE_API_URL || 'https://anotherme-backend.onrender.com').replace(/\/$/, '');
  return new EventSource(`${base}/api/admin/live?token=${encodeURIComponent(token)}`);
}
