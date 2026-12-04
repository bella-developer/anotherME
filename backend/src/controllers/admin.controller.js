import User from '../models/User.model.js';
import Post from '../models/Post.model.js';
import Circle from '../models/Circle.model.js';
import Comment from '../models/Comment.model.js';
import { createSuccessResponse } from '../utils/response.utils.js';
import { verifyAccessToken } from '../utils/jwt.utils.js';

/**
 * Admin Controller
 * Get platform statistics and analytics
 */

/**
 * GET /api/admin/stats
 * Get comprehensive platform statistics
 */
export async function getStatistics(req, res, next) {
  try {
    // Verify admin access
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      const error = new Error('Access denied. Admin privileges required.');
      error.statusCode = 403;
      error.code = 'ADMIN_ACCESS_DENIED';
      throw error;
    }

    // Calculate date ranges
    const now = new Date();
    const last24h = new Date(now - 24 * 60 * 60 * 1000);
    const last7d = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const last30d = new Date(now - 30 * 24 * 60 * 60 * 1000);

    // User Statistics
    const totalUsers = await User.countDocuments();
    const newUsersLast24h = await User.countDocuments({ createdAt: { $gte: last24h } });
    const newUsersLast7d = await User.countDocuments({ createdAt: { $gte: last7d } });
    const newUsersLast30d = await User.countDocuments({ createdAt: { $gte: last30d } });
    
    // Gender distribution
    const maleUsers = await User.countDocuments({ gender: 'male' });
    const femaleUsers = await User.countDocuments({ gender: 'female' });
    const otherGender = totalUsers - maleUsers - femaleUsers;

    // Post Statistics
    const totalPosts = await Post.countDocuments();
    const postsLast24h = await Post.countDocuments({ createdAt: { $gte: last24h } });
    const postsLast7d = await Post.countDocuments({ createdAt: { $gte: last7d } });
    const postsLast30d = await Post.countDocuments({ createdAt: { $gte: last30d } });
    
    // Posts with images
    const postsWithImages = await Post.countDocuments({ 'image.url': { $exists: true, $ne: null } });

    // Room Statistics
    const darkRoomPosts = await Post.countDocuments({ room: 'dark' });
    const fantasyRoomPosts = await Post.countDocuments({ room: 'fantasy' });
    const philoRoomPosts = await Post.countDocuments({ room: 'philo' });

    // Circle Statistics
    const totalCircles = await Circle.countDocuments();
    const darkRoomCircles = await Circle.countDocuments({ room: 'dark' });
    const fantasyRoomCircles = await Circle.countDocuments({ room: 'fantasy' });
    const philoRoomCircles = await Circle.countDocuments({ room: 'philo' });

    // Comment Statistics
    const totalComments = await Comment.countDocuments();
    const commentsLast24h = await Comment.countDocuments({ createdAt: { $gte: last24h } });
    const commentsLast7d = await Comment.countDocuments({ createdAt: { $gte: last7d } });
    const commentsLast30d = await Comment.countDocuments({ createdAt: { $gte: last30d } });

    // Engagement Statistics
    const allPosts = await Post.find().select('reactions');
    const totalReactions = allPosts.reduce((sum, post) => {
      const postReactions = Object.values(post.reactions || {}).reduce((a, b) => a + b, 0);
      return sum + postReactions;
    }, 0);

    const allComments = await Comment.find().select('reactions');
    const totalCommentReactions = allComments.reduce((sum, comment) => {
      const commentReactions = Object.values(comment.reactions || {}).reduce((a, b) => a + b, 0);
      return sum + commentReactions;
    }, 0);

    // Calculate engagement rate
    const totalEngagement = totalReactions + totalCommentReactions + totalComments;
    const engagementRate = totalPosts > 0 ? (totalEngagement / totalPosts).toFixed(2) : 0;

    // Top categories
    const categoryStats = await Post.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Most active users (by posts)
    const mostActiveUsers = await Post.aggregate([
      { $group: { _id: '$authorId', postCount: { $sum: 1 } } },
      { $sort: { postCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          username: '$user.username',
          postCount: 1
        }
      }
    ]);

    // Room engagement comparison
    const roomEngagement = [
      {
        room: 'dark',
        posts: darkRoomPosts,
        circles: darkRoomCircles,
        comments: await Comment.countDocuments({
          circleId: { $in: await Circle.find({ room: 'dark' }).distinct('_id') }
        })
      },
      {
        room: 'fantasy',
        posts: fantasyRoomPosts,
        circles: fantasyRoomCircles,
        comments: await Comment.countDocuments({
          circleId: { $in: await Circle.find({ room: 'fantasy' }).distinct('_id') }
        })
      },
      {
        room: 'philo',
        posts: philoRoomPosts,
        circles: philoRoomCircles,
        comments: await Comment.countDocuments({
          circleId: { $in: await Circle.find({ room: 'philo' }).distinct('_id') }
        })
      }
    ];

    // Response
    const stats = {
      users: {
        total: totalUsers,
        new24h: newUsersLast24h,
        new7d: newUsersLast7d,
        new30d: newUsersLast30d,
        gender: {
          male: maleUsers,
          female: femaleUsers,
          other: otherGender,
          malePercentage: totalUsers > 0 ? ((maleUsers / totalUsers) * 100).toFixed(1) : 0,
          femalePercentage: totalUsers > 0 ? ((femaleUsers / totalUsers) * 100).toFixed(1) : 0,
          otherPercentage: totalUsers > 0 ? ((otherGender / totalUsers) * 100).toFixed(1) : 0
        }
      },
      posts: {
        total: totalPosts,
        new24h: postsLast24h,
        new7d: postsLast7d,
        new30d: postsLast30d,
        withImages: postsWithImages,
        imagePercentage: totalPosts > 0 ? ((postsWithImages / totalPosts) * 100).toFixed(1) : 0
      },
      circles: {
        total: totalCircles,
        byRoom: {
          dark: darkRoomCircles,
          fantasy: fantasyRoomCircles,
          philo: philoRoomCircles
        }
      },
      comments: {
        total: totalComments,
        new24h: commentsLast24h,
        new7d: commentsLast7d,
        new30d: commentsLast30d
      },
      engagement: {
        totalReactions: totalReactions + totalCommentReactions,
        postReactions: totalReactions,
        commentReactions: totalCommentReactions,
        engagementRate: parseFloat(engagementRate),
        averageCommentsPerPost: totalPosts > 0 ? (totalComments / totalPosts).toFixed(2) : 0
      },
      rooms: roomEngagement,
      topCategories: categoryStats,
      mostActiveUsers: mostActiveUsers,
      timestamp: new Date().toISOString()
    };

    res.status(200).json(
      createSuccessResponse(stats, 'Statistics retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/users
 * Get detailed list of all users with post counts
 */
export async function getDetailedUsers(req, res, next) {
  try {
    // Verify admin access
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      const error = new Error('Access denied. Admin privileges required.');
      error.statusCode = 403;
      error.code = 'ADMIN_ACCESS_DENIED';
      throw error;
    }

    // Get all users with post counts per room
    const users = await User.aggregate([
      {
        $lookup: {
          from: 'posts',
          localField: '_id',
          foreignField: 'authorId',
          as: 'posts'
        }
      },
      {
        $addFields: {
          totalPosts: { $size: '$posts' },
          darkPosts: {
            $size: {
              $filter: {
                input: '$posts',
                as: 'post',
                cond: { $eq: ['$$post.room', 'dark'] }
              }
            }
          },
          fantasyPosts: {
            $size: {
              $filter: {
                input: '$posts',
                as: 'post',
                cond: { $eq: ['$$post.room', 'fantasy'] }
              }
            }
          },
          philoPosts: {
            $size: {
              $filter: {
                input: '$posts',
                as: 'post',
                cond: { $eq: ['$$post.room', 'philo'] }
              }
            }
          }
        }
      },
      {
        $project: {
          username: 1,
          email: 1,
          gender: 1,
          createdAt: 1,
          totalPosts: 1,
          darkPosts: 1,
          fantasyPosts: 1,
          philoPosts: 1
        }
      },
      { $sort: { totalPosts: -1 } }
    ]);

    res.status(200).json(
      createSuccessResponse({ users }, 'User details retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/posts
 * Get detailed list of all posts
 */
export async function getDetailedPosts(req, res, next) {
  try {
    // Verify admin access
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      const error = new Error('Access denied. Admin privileges required.');
      error.statusCode = 403;
      error.code = 'ADMIN_ACCESS_DENIED';
      throw error;
    }

    // Get all posts with author info
    const posts = await Post.find()
      .select('title room category createdAt authorId commentCount reactions image')
      .populate('authorId', 'username')
      .sort({ createdAt: -1 })
      .lean();

    // Calculate total reactions for each post
    const postsWithStats = posts.map(post => ({
      id: post._id,
      title: post.title,
      author: post.authorId?.username || 'Unknown',
      room: post.room,
      category: post.category,
      hasImage: !!post.image?.url,
      commentCount: post.commentCount || 0,
      reactionCount: Object.values(post.reactions || {}).reduce((a, b) => a + b, 0),
      createdAt: post.createdAt
    }));

    res.status(200).json(
      createSuccessResponse({ posts: postsWithStats }, 'Post details retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/circles
 * Get detailed list of all circles
 */
export async function getDetailedCircles(req, res, next) {
  try {
    // Verify admin access
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      const error = new Error('Access denied. Admin privileges required.');
      error.statusCode = 403;
      error.code = 'ADMIN_ACCESS_DENIED';
      throw error;
    }

    // Get all circles with creator info
    const circles = await Circle.find()
      .select('name room memberCount postCount createdAt creatorId')
      .populate('creatorId', 'username')
      .sort({ postCount: -1 })
      .lean();

    const circlesWithStats = circles.map(circle => ({
      id: circle._id,
      name: circle.name,
      creator: circle.creatorId?.username || 'Unknown',
      room: circle.room,
      memberCount: circle.memberCount || 0,
      postCount: circle.postCount || 0,
      createdAt: circle.createdAt
    }));

    res.status(200).json(
      createSuccessResponse({ circles: circlesWithStats }, 'Circle details retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// Real-time / live admin endpoints
// ---------------------------------------------------------------------------

/**
 * Helper: verify admin role, optionally bootstrapping req.user from ?token=
 * Returns the user document or throws a 403 error.
 */
async function _requireAdminUser(req) {
  // If req.user is not set yet (SSE via EventSource can't send headers),
  // attempt to authenticate via query param token.
  if (!req.user && req.query.token) {
    try {
      const decoded = verifyAccessToken(req.query.token);
      const found = await User.findById(decoded.userId);
      if (found) {
        req.user = { id: found._id.toString(), username: found.username };
      }
    } catch (_err) {
      // token invalid — fall through to 403 below
    }
  }

  if (!req.user) {
    const err = new Error('Access denied. Admin privileges required.');
    err.statusCode = 403;
    err.code = 'ADMIN_ACCESS_DENIED';
    throw err;
  }

  const user = await User.findById(req.user.id);
  if (!user || user.role !== 'admin') {
    const err = new Error('Access denied. Admin privileges required.');
    err.statusCode = 403;
    err.code = 'ADMIN_ACCESS_DENIED';
    throw err;
  }
  return user;
}

/**
 * Build the live snapshot payload.
 */
async function _buildSnapshot() {
  const now = new Date();
  const fiveMinAgo = new Date(now - 5 * 60 * 1000);
  const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

  // Online users (lastActive within 5 min)
  const onlineUsers = await User.find(
    { lastActive: { $gte: fiveMinAgo } },
    { username: 1, lastActive: 1, _id: 0 }
  )
    .sort({ lastActive: -1 })
    .limit(50)
    .lean();

  // Recently offline: active 5–30 min ago (just left)
  const thirtyMinAgo = new Date(now - 30 * 60 * 1000);
  const recentlyOffline = await User.find(
    { lastActive: { $gte: thirtyMinAgo, $lt: fiveMinAgo } },
    { username: 1, lastActive: 1, _id: 0 }
  )
    .sort({ lastActive: -1 })
    .limit(20)
    .lean();

  // New users / posts in last 24 h
  const newUsers24h = await User.countDocuments({ createdAt: { $gte: oneDayAgo } });
  const newPosts24h = await Post.countDocuments({ createdAt: { $gte: oneDayAgo } });

  // Room engagement (posts + comments per room last 24 h)
  const rooms = ['dark', 'fantasy', 'philo'];
  const roomEngagement = await Promise.all(
    rooms.map(async (room) => {
      const posts = await Post.countDocuments({ room, createdAt: { $gte: oneDayAgo } });
      // Comments tied to posts in this room
      const postIds = await Post.find({ room, createdAt: { $gte: oneDayAgo } }).distinct('_id');
      const comments = await Comment.countDocuments({
        postId: { $in: postIds },
        createdAt: { $gte: oneDayAgo },
      });
      return { room, posts, comments };
    })
  );

  // Top engagers (last 24 h): combine Post + Comment counts per user
  const [postEngagers, commentEngagers] = await Promise.all([
    Post.aggregate([
      { $match: { createdAt: { $gte: oneDayAgo } } },
      { $group: { _id: '$authorId', postCount: { $sum: 1 } } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $project: { username: '$user.username', postCount: 1, _id: 1 } },
    ]),
    Comment.aggregate([
      { $match: { createdAt: { $gte: oneDayAgo } } },
      { $group: { _id: '$authorId', commentCount: { $sum: 1 } } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $project: { username: '$user.username', commentCount: 1, _id: 1 } },
    ]),
  ]);

  // Merge post + comment counts by userId string
  const engagerMap = new Map();
  for (const p of postEngagers) {
    const key = p._id.toString();
    engagerMap.set(key, {
      username: p.username,
      postCount: p.postCount,
      commentCount: 0,
    });
  }
  for (const c of commentEngagers) {
    const key = c._id.toString();
    if (engagerMap.has(key)) {
      engagerMap.get(key).commentCount = c.commentCount;
    } else {
      engagerMap.set(key, { username: c.username, postCount: 0, commentCount: c.commentCount });
    }
  }
  const topEngagers = Array.from(engagerMap.values())
    .map((e) => ({ ...e, totalEngagement: e.postCount + e.commentCount }))
    .sort((a, b) => b.totalEngagement - a.totalEngagement)
    .slice(0, 5);

  // Top writers (last 7 d)
  const topWriters = await Post.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo } } },
    { $group: { _id: '$authorId', postCount: { $sum: 1 } } },
    { $sort: { postCount: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    { $project: { username: '$user.username', postCount: 1, _id: 0 } },
  ]);

  return {
    onlineUsers,
    recentlyOffline,
    newUsers24h,
    newPosts24h,
    roomEngagement,
    topEngagers,
    topWriters,
    timestamp: new Date().toISOString(),
  };
}

/**
 * GET /api/admin/live
 * Server-Sent Events endpoint for real-time admin dashboard data.
 */
export async function getAdminLiveStream(req, res, next) {
  // Admin check (and optional token-based auth for EventSource)
  let adminVerified = false;
  try {
    await _requireAdminUser(req);
    adminVerified = true;
  } catch (error) {
    return next(error);
  }

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  // Helper: write an SSE event
  const sendEvent = (eventName, data) => {
    res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  // Initial connected event
  sendEvent('connected', { timestamp: new Date().toISOString() });

  // Flush headers immediately
  if (typeof res.flush === 'function') res.flush();

  // Send snapshot every 3 seconds for real-time statistics
  const intervalId = setInterval(async () => {
    try {
      const snapshot = await _buildSnapshot();
      sendEvent('snapshot', snapshot);
      if (typeof res.flush === 'function') res.flush();
    } catch (err) {
      console.error('[AdminLiveStream] snapshot error:', err.message);
    }
  }, 3000);

  // Clean up on client disconnect
  req.on('close', () => {
    clearInterval(intervalId);
    res.end();
  });
}

/**
 * GET /api/admin/online-users
 * REST fallback: users active in the last 5 minutes.
 */
export async function getAdminOnlineUsers(req, res, next) {
  try {
    await _requireAdminUser(req);

    const now = Date.now();
    const fiveMinAgo = new Date(now - 5 * 60 * 1000);
    const thirtyMinAgo = new Date(now - 30 * 60 * 1000);

    const [users, recentlyOffline] = await Promise.all([
      User.find(
        { lastActive: { $gte: fiveMinAgo } },
        { username: 1, lastActive: 1, role: 1, _id: 0 }
      ).sort({ lastActive: -1 }).lean(),
      User.find(
        { lastActive: { $gte: thirtyMinAgo, $lt: fiveMinAgo } },
        { username: 1, lastActive: 1, _id: 0 }
      ).sort({ lastActive: -1 }).limit(20).lean(),
    ]);

    res.status(200).json(
      createSuccessResponse(
        { users, recentlyOffline, count: users.length, timestamp: new Date().toISOString() },
        'Online users retrieved successfully'
      )
    );
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/top-engagers
 * REST: top 10 users by post + comment count in last 24 h.
 */
export async function getAdminTopEngagers(req, res, next) {
  try {
    await _requireAdminUser(req);

    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [postEngagers, commentEngagers] = await Promise.all([
      Post.aggregate([
        { $match: { createdAt: { $gte: oneDayAgo } } },
        { $group: { _id: '$authorId', postCount: { $sum: 1 } } },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user',
          },
        },
        { $unwind: '$user' },
        { $project: { username: '$user.username', postCount: 1, _id: 1 } },
      ]),
      Comment.aggregate([
        { $match: { createdAt: { $gte: oneDayAgo } } },
        { $group: { _id: '$authorId', commentCount: { $sum: 1 } } },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user',
          },
        },
        { $unwind: '$user' },
        { $project: { username: '$user.username', commentCount: 1, _id: 1 } },
      ]),
    ]);

    const engagerMap = new Map();
    for (const p of postEngagers) {
      engagerMap.set(p._id.toString(), {
        username: p.username,
        postCount: p.postCount,
        commentCount: 0,
      });
    }
    for (const c of commentEngagers) {
      const key = c._id.toString();
      if (engagerMap.has(key)) {
        engagerMap.get(key).commentCount = c.commentCount;
      } else {
        engagerMap.set(key, { username: c.username, postCount: 0, commentCount: c.commentCount });
      }
    }
    const engagers = Array.from(engagerMap.values())
      .map((e) => ({ ...e, totalEngagement: e.postCount + e.commentCount }))
      .sort((a, b) => b.totalEngagement - a.totalEngagement)
      .slice(0, 10);

    res.status(200).json(
      createSuccessResponse(
        { engagers, timestamp: new Date().toISOString() },
        'Top engagers retrieved successfully'
      )
    );
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/top-writers
 * REST: top 10 authors by post count in last 7 days.
 */
export async function getAdminTopWriters(req, res, next) {
  try {
    await _requireAdminUser(req);

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const writers = await Post.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: '$authorId', postCount: { $sum: 1 } } },
      { $sort: { postCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $project: { username: '$user.username', postCount: 1, _id: 0 } },
    ]);

    res.status(200).json(
      createSuccessResponse(
        { writers, timestamp: new Date().toISOString() },
        'Top writers retrieved successfully'
      )
    );
  } catch (error) {
    next(error);
  }
}
