import express from 'express';
import * as adminController from '../controllers/admin.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { readRateLimiter } from '../middlewares/rateLimit.middleware.js';

const router = express.Router();

/**
 * GET /api/admin/stats
 * Get comprehensive platform statistics
 * Requires: admin authentication
 */
router.get('/stats',
  authenticate,
  readRateLimiter,
  adminController.getStatistics
);

/**
 * GET /api/admin/users
 * Get detailed list of all users
 * Requires: admin authentication
 */
router.get('/users',
  authenticate,
  readRateLimiter,
  adminController.getDetailedUsers
);

/**
 * GET /api/admin/posts
 * Get detailed list of all posts
 * Requires: admin authentication
 */
router.get('/posts',
  authenticate,
  readRateLimiter,
  adminController.getDetailedPosts
);

/**
 * GET /api/admin/circles
 * Get detailed list of all circles
 * Requires: admin authentication
 */
router.get('/circles',
  authenticate,
  readRateLimiter,
  adminController.getDetailedCircles
);

/**
 * GET /api/admin/live
 * Server-Sent Events: real-time admin dashboard stream
 * Auth is handled inside the controller via ?token= query param
 * because EventSource cannot send Authorization headers.
 * Do NOT add the authenticate middleware here.
 */
router.get('/live', adminController.getAdminLiveStream);

/**
 * GET /api/admin/online-users
 * REST fallback: users active in last 5 minutes
 */
router.get('/online-users', authenticate, readRateLimiter, adminController.getAdminOnlineUsers);

/**
 * GET /api/admin/top-engagers
 * REST: top engagers by post + comment count last 24h
 */
router.get('/top-engagers', authenticate, readRateLimiter, adminController.getAdminTopEngagers);

/**
 * GET /api/admin/top-writers
 * REST: top writers by post count last 7 days
 */
router.get('/top-writers', authenticate, readRateLimiter, adminController.getAdminTopWriters);

export default router;
