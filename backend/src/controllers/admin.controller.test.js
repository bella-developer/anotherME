import { describe, it, mock, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';

// We import the models so we can mock their methods
import User from '../models/User.model.js';
import Post from '../models/Post.model.js';
import Comment from '../models/Comment.model.js';

import {
  getAdminLiveStream,
  getAdminOnlineUsers,
  getAdminTopEngagers,
  getAdminTopWriters,
} from './admin.controller.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeReq(overrides = {}) {
  const req = {
    user: { id: new mongoose.Types.ObjectId().toString(), username: 'admin' },
    query: {},
    headers: {},
    ...overrides,
    // Simple EventEmitter-like for 'close'
    _closeListeners: [],
    on(event, cb) {
      if (event === 'close') this._closeListeners.push(cb);
    },
    emit(event) {
      if (event === 'close') this._closeListeners.forEach((cb) => cb());
    },
  };
  return req;
}

function makeRes() {
  const res = {
    _headers: {},
    _body: null,
    _status: null,
    setHeader(key, val) {
      this._headers[key] = val;
    },
    write(chunk) {
      if (!this._written) this._written = [];
      this._written.push(chunk);
    },
    end() {
      this._ended = true;
    },
    flush() {},
    status(code) {
      this._status = code;
      return this;
    },
    json(payload) {
      this._body = payload;
      return this;
    },
  };
  return res;
}

const ADMIN_USER_DOC = { _id: new mongoose.Types.ObjectId(), role: 'admin', username: 'admin' };
const REGULAR_USER_DOC = { _id: new mongoose.Types.ObjectId(), role: 'user', username: 'regular' };

// ---------------------------------------------------------------------------
// getAdminLiveStream
// ---------------------------------------------------------------------------

describe('getAdminLiveStream', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('sets SSE headers and sends connected event', async () => {
    mock.method(User, 'findById', async () => ADMIN_USER_DOC);
    // Mock all DB calls used inside _buildSnapshot (called by the interval — but
    // we don't wait for the interval to fire, so we just need findById to work)
    mock.method(User, 'find', () => ({
      sort: () => ({ limit: () => ({ lean: async () => [] }) }),
    }));
    mock.method(User, 'countDocuments', async () => 0);
    mock.method(Post, 'countDocuments', async () => 0);
    mock.method(Post, 'find', () => ({ distinct: async () => [] }));
    mock.method(Comment, 'countDocuments', async () => 0);
    mock.method(Post, 'aggregate', async () => []);
    mock.method(Comment, 'aggregate', async () => []);

    const req = makeReq();
    const res = makeRes();
    const next = mock.fn();

    await getAdminLiveStream(req, res, next);

    // SSE headers
    assert.strictEqual(res._headers['Content-Type'], 'text/event-stream');
    assert.strictEqual(res._headers['Cache-Control'], 'no-cache');
    assert.strictEqual(res._headers['Connection'], 'keep-alive');
    assert.strictEqual(res._headers['X-Accel-Buffering'], 'no');

    // Initial connected event written
    assert.ok(Array.isArray(res._written), 'should have written at least one chunk');
    const first = res._written[0];
    assert.ok(first.includes('event: connected'), 'first chunk should be a connected event');
    assert.ok(first.includes('"timestamp"'), 'connected event should contain timestamp');

    // next should not have been called (no error)
    assert.strictEqual(next.mock.callCount(), 0);
  });

  it('calls next with 403 error when user is not admin', async () => {
    mock.method(User, 'findById', async () => REGULAR_USER_DOC);

    const req = makeReq();
    const res = makeRes();
    const next = mock.fn();

    await getAdminLiveStream(req, res, next);

    assert.strictEqual(next.mock.callCount(), 1);
    const err = next.mock.calls[0].arguments[0];
    assert.strictEqual(err.statusCode, 403);
  });

  it('calls next with 403 when req.user is missing and no token', async () => {
    // No user, no query token
    mock.method(User, 'findById', async () => null);

    const req = makeReq({ user: null });
    const res = makeRes();
    const next = mock.fn();

    await getAdminLiveStream(req, res, next);

    assert.strictEqual(next.mock.callCount(), 1);
    const err = next.mock.calls[0].arguments[0];
    assert.strictEqual(err.statusCode, 403);
  });

  it('clears interval and ends response on req close', async () => {
    mock.method(User, 'findById', async () => ADMIN_USER_DOC);
    mock.method(User, 'find', () => ({
      sort: () => ({ limit: () => ({ lean: async () => [] }) }),
    }));
    mock.method(User, 'countDocuments', async () => 0);
    mock.method(Post, 'countDocuments', async () => 0);
    mock.method(Post, 'find', () => ({ distinct: async () => [] }));
    mock.method(Comment, 'countDocuments', async () => 0);
    mock.method(Post, 'aggregate', async () => []);
    mock.method(Comment, 'aggregate', async () => []);

    const req = makeReq();
    const res = makeRes();
    const next = mock.fn();

    await getAdminLiveStream(req, res, next);

    // Simulate client disconnect
    req.emit('close');

    assert.strictEqual(res._ended, true);
  });
});

// ---------------------------------------------------------------------------
// getAdminOnlineUsers
// ---------------------------------------------------------------------------

describe('getAdminOnlineUsers', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('returns { users, count, timestamp } for admin', async () => {
    mock.method(User, 'findById', async () => ADMIN_USER_DOC);

    const fakeUsers = [
      { username: 'alice', lastActive: new Date(), role: 'user' },
      { username: 'bob', lastActive: new Date(), role: 'user' },
    ];
    const fakeOffline = [
      { username: 'carol', lastActive: new Date(Date.now() - 10 * 60 * 1000) },
    ];

    // Both User.find calls (online + recentlyOffline) go through the same mock.
    // Return fakeUsers on the first call, fakeOffline on the second.
    let findCallCount = 0;
    mock.method(User, 'find', () => {
      const result = findCallCount === 0 ? fakeUsers : fakeOffline;
      findCallCount++;
      return { sort: () => ({ limit: () => ({ lean: async () => result }), lean: async () => result }) };
    });

    const req = makeReq();
    const res = makeRes();
    const next = mock.fn();

    await getAdminOnlineUsers(req, res, next);

    assert.strictEqual(res._status, 200);
    assert.ok(res._body, 'response body should be set');
    const data = res._body.data;
    assert.ok(Array.isArray(data.users), 'data.users should be array');
    assert.strictEqual(data.users.length, 2);
    assert.strictEqual(data.count, 2);
    assert.ok(Array.isArray(data.recentlyOffline), 'data.recentlyOffline should be array');
    assert.ok(typeof data.timestamp === 'string', 'timestamp should be string');
  });

  it('calls next with 403 when role is user', async () => {
    mock.method(User, 'findById', async () => REGULAR_USER_DOC);

    const req = makeReq();
    const res = makeRes();
    const next = mock.fn();

    await getAdminOnlineUsers(req, res, next);

    assert.strictEqual(next.mock.callCount(), 1);
    assert.strictEqual(next.mock.calls[0].arguments[0].statusCode, 403);
  });
});

// ---------------------------------------------------------------------------
// getAdminTopEngagers
// ---------------------------------------------------------------------------

describe('getAdminTopEngagers', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('returns engagers sorted by totalEngagement desc', async () => {
    mock.method(User, 'findById', async () => ADMIN_USER_DOC);

    const userId1 = new mongoose.Types.ObjectId();
    const userId2 = new mongoose.Types.ObjectId();

    mock.method(Post, 'aggregate', async () => [
      { _id: userId1, username: 'alice', postCount: 3 },
      { _id: userId2, username: 'bob', postCount: 1 },
    ]);
    mock.method(Comment, 'aggregate', async () => [
      { _id: userId1, username: 'alice', commentCount: 2 },
      { _id: userId2, username: 'bob', commentCount: 10 },
    ]);

    const req = makeReq();
    const res = makeRes();
    const next = mock.fn();

    await getAdminTopEngagers(req, res, next);

    assert.strictEqual(res._status, 200);
    const { engagers } = res._body.data;
    assert.ok(Array.isArray(engagers));
    // bob: 1 + 10 = 11, alice: 3 + 2 = 5 → bob should be first
    assert.strictEqual(engagers[0].username, 'bob');
    assert.strictEqual(engagers[0].totalEngagement, 11);
    assert.strictEqual(engagers[1].username, 'alice');
    assert.strictEqual(engagers[1].totalEngagement, 5);
  });

  it('calls next with 403 for non-admin', async () => {
    mock.method(User, 'findById', async () => REGULAR_USER_DOC);

    const req = makeReq();
    const res = makeRes();
    const next = mock.fn();

    await getAdminTopEngagers(req, res, next);

    assert.strictEqual(next.mock.callCount(), 1);
    assert.strictEqual(next.mock.calls[0].arguments[0].statusCode, 403);
  });
});

// ---------------------------------------------------------------------------
// getAdminTopWriters
// ---------------------------------------------------------------------------

describe('getAdminTopWriters', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('returns writers array', async () => {
    mock.method(User, 'findById', async () => ADMIN_USER_DOC);

    mock.method(Post, 'aggregate', async () => [
      { username: 'carol', postCount: 8 },
      { username: 'dave', postCount: 5 },
    ]);

    const req = makeReq();
    const res = makeRes();
    const next = mock.fn();

    await getAdminTopWriters(req, res, next);

    assert.strictEqual(res._status, 200);
    const { writers } = res._body.data;
    assert.ok(Array.isArray(writers));
    assert.strictEqual(writers[0].username, 'carol');
    assert.strictEqual(writers[0].postCount, 8);
  });

  it('calls next with 403 for non-admin', async () => {
    mock.method(User, 'findById', async () => REGULAR_USER_DOC);

    const req = makeReq();
    const res = makeRes();
    const next = mock.fn();

    await getAdminTopWriters(req, res, next);

    assert.strictEqual(next.mock.callCount(), 1);
    assert.strictEqual(next.mock.calls[0].arguments[0].statusCode, 403);
  });
});
