import { describe, it, mock, afterEach } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import Post from '../models/Post.model.js';
import Circle from '../models/Circle.model.js';
import * as postController from './post.controller.js';
import { validateUpdatePost } from '../middlewares/validation.middleware.js';

function runValidationChain(middlewares, req) {
  return new Promise((resolve) => {
    let idx = 0;
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        resolve({ blocked: true, statusCode: this.statusCode, body: payload });
        return this;
      },
    };
    const next = (err) => {
      if (err) {
        resolve({ blocked: true, error: err });
        return;
      }
      const mw = middlewares[idx++];
      if (!mw) {
        resolve({ blocked: false });
        return;
      }
      Promise.resolve(mw(req, res, next)).catch((e) => resolve({ blocked: true, error: e }));
    };
    next();
  });
}

describe('Post Controller - updatePost', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('should update content, title, category, circle, and image buffer and return createSuccessResponse shape', async () => {
    const userId = new mongoose.Types.ObjectId();
    const postId = new mongoose.Types.ObjectId();
    const oldCircleId = new mongoose.Types.ObjectId();
    const newCircleId = new mongoose.Types.ObjectId();

    const mockPostDoc = {
      _id: postId,
      authorId: userId,
      room: 'fantasy',
      title: 'Old Title',
      content: 'Original content here',
      contentSanitized: '<p>Original content here</p>',
      category: 'CREATIVE',
      circleId: oldCircleId,
      circles: [{ circleId: oldCircleId, name: 'Old Circle', color: '#D97757', icon: '⬢' }],
      image: { url: 'https://old.example/img.png', publicId: 'old_id' },
      image_url: 'https://old.example/img.png',
      reactions: {},
      userReactions: [],
      commentCount: 2,
      isCircleTopic: false,
      createdAt: new Date('2026-01-01T00:00:00Z'),
      updatedAt: new Date('2026-01-01T00:00:00Z'),
      save: mock.fn(async function save() { return this; }),
      populate: mock.fn(async function populate() {
        this.circles = [{
          circleId: { _id: newCircleId, name: 'New Circle', description: 'Desc', room: 'fantasy' },
          name: 'New Circle',
          color: '#D97757',
          icon: '⬢',
        }];
        this.circleId = { _id: newCircleId, name: 'New Circle', room: 'fantasy' };
        return this;
      }),
      toObject() {
        return { ...this };
      },
    };

    mock.method(Post, 'findById', async () => mockPostDoc);
    mock.method(Circle, 'findById', async () => ({ _id: newCircleId, name: 'New Circle', room: 'fantasy' }));
    mock.method(Circle, 'findByIdAndUpdate', async () => null);

    const req = {
      params: { id: postId.toString() },
      body: {
        content: 'Updated post content with enough characters',
        title: 'Updated Title',
        category: 'DAYDREAM',
        circleId: newCircleId.toString(),
      },
      file: {
        buffer: Buffer.from('fake-image-bytes'),
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
      },
      user: { id: userId.toString() },
    };

    let statusCode;
    let jsonPayload;
    const res = {
      status(code) { statusCode = code; return this; },
      json(payload) { jsonPayload = payload; return this; },
    };
    const next = mock.fn((err) => { if (err) throw err; });

    await postController.updatePost(req, res, next);

    assert.strictEqual(statusCode, 200);
    assert.strictEqual(jsonPayload.status, 'success');
    assert.strictEqual(jsonPayload.message, 'Post updated successfully');
    assert.strictEqual(jsonPayload.data.id, postId.toString());
    assert.strictEqual(jsonPayload.data.title, 'Updated Title');
    assert.strictEqual(jsonPayload.data.category, 'DAYDREAM');
    assert.strictEqual(jsonPayload.data.isAuthor, true);
    assert.ok(jsonPayload.data.content.includes('Updated post content with enough characters'));
    assert.ok(jsonPayload.data.image?.url?.startsWith('data:image/jpeg;base64,'));
    assert.strictEqual(jsonPayload.data.image_url, jsonPayload.data.image.url);
    assert.strictEqual(jsonPayload.data.circle.id, newCircleId.toString());
    assert.strictEqual(jsonPayload.data.circle.name, 'New Circle');
    assert.strictEqual(mockPostDoc.save.mock.callCount(), 1);
  });

  it('should clear image and title when removeImage=true and title=""', async () => {
    const userId = new mongoose.Types.ObjectId();
    const postId = new mongoose.Types.ObjectId();
    const circleId = new mongoose.Types.ObjectId();

    const mockPostDoc = {
      _id: postId,
      authorId: userId,
      room: 'philo',
      title: 'Old Title',
      content: 'Original reflection content',
      contentSanitized: '<p>Original reflection content</p>',
      category: 'DEEP',
      circleId,
      circles: [{ circleId, name: 'Thinkers', color: '#D97757', icon: '⬢' }],
      image: { url: 'https://old.example/img.png', publicId: 'old_id' },
      image_url: 'https://old.example/img.png',
      reactions: {},
      userReactions: [],
      commentCount: 0,
      isCircleTopic: false,
      save: mock.fn(async function save() { return this; }),
      populate: mock.fn(async function populate() { return this; }),
      toObject() {
        return { ...this };
      },
    };

    mock.method(Post, 'findById', async () => mockPostDoc);

    const req = {
      params: { id: postId.toString() },
      body: {
        content: 'Edited reflection without image or title',
        title: '',
        removeImage: 'true',
      },
      user: { id: userId.toString() },
    };

    let jsonPayload;
    const res = {
      status() { return this; },
      json(payload) { jsonPayload = payload; return this; },
    };
    const next = mock.fn((err) => { if (err) throw err; });

    await postController.updatePost(req, res, next);

    assert.strictEqual(jsonPayload.data.title, null);
    assert.strictEqual(jsonPayload.data.image_url, null);
    assert.strictEqual(jsonPayload.data.image.url, null);
  });

  it('validateUpdatePost rejects whitespace-only short content and accepts valid edits', async () => {
    const valid = await runValidationChain(validateUpdatePost, {
      params: { id: '507f1f77bcf86cd799439011' },
      body: {
        content: 'Valid updated post content!',
        title: 'New Title',
        category: 'CONFESSION',
        circleId: '507f1f77bcf86cd799439012',
      },
    });
    assert.strictEqual(valid.blocked, false);

    const blankContent = await runValidationChain(validateUpdatePost, {
      params: { id: '507f1f77bcf86cd799439011' },
      body: { content: '            ' },
    });
    assert.strictEqual(blankContent.blocked, true);
    assert.strictEqual(blankContent.statusCode, 400);

    const badCategory = await runValidationChain(validateUpdatePost, {
      params: { id: '507f1f77bcf86cd799439011' },
      body: { category: 'INVALID_CATEGORY' },
    });
    assert.strictEqual(badCategory.blocked, true);
    assert.strictEqual(badCategory.statusCode, 400);
  });
});
