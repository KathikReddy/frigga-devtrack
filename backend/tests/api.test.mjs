import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

let mongoServer;

process.env.JWT_SECRET = randomBytes(48).toString('hex');
process.env.JWT_EXPIRES_IN = '15m';

const { createApp } = require('../src/app');
const Activity = require('../src/models/Activity');
const { Issue } = require('../src/models/Issue');
const Project = require('../src/models/Project');
const User = require('../src/models/User');
const { connectDatabase } = require('../src/config/database');

const app = createApp();

async function createAccount() {
  const password = `${randomBytes(24).toString('hex')}Aa1!`;

  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Test User',
      email: `user-${randomBytes(8).toString('hex')}@example.test`,
      password,
    });

  expect(response.status).toBe(201);

  return {
    token: response.body.data.token,
    password,
    user: response.body.data.user
  };
}
function authorized(token) {
  return request.agent(app).set('Authorization', `Bearer ${token}`);
}
describe('DevTrack API', () => {

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();

    await connectDatabase(
      mongoServer.getUri('devtrack_test'),
      { serverSelectionTimeoutMS: 5000 }
    );
  }, 120000);

  beforeEach(async () => {
    await Promise.all([
      Activity.deleteMany({}),
      Issue.deleteMany({}),
      Project.deleteMany({}),
      User.deleteMany({}),
    ]);
  });

  afterAll(async () => {
    try {
      await mongoose.disconnect();
    } finally {
      if (mongoServer) {
        await mongoServer.stop();
      }
    }
  }, 30000);

  it('registers, logs in, and returns the authenticated profile without secrets', async () => {
    const account = await createAccount();

    expect(account.user).not.toHaveProperty('password');
    expect(account.user).toMatchObject({ name: 'Test User' });

    const profile = await authorized(account.token)
      .get('/api/auth/me');

    expect(profile.status).toBe(200);
    expect(profile.body.data.user.email).toBe(account.user.email);
    expect(profile.body.data.user).not.toHaveProperty('password');

    const login = await request(app)
      .post('/api/auth/login')
      .send({
        email: account.user.email,
        password: account.password,
      });

    expect(login.status).toBe(200);
    expect(login.body.data.token).toEqual(expect.any(String));
    expect(login.body.data.user).not.toHaveProperty('password');
  });

  it('rejects invalid registration input and unauthenticated protected requests', async () => {
    const invalid = await request(app)
      .post('/api/auth/register')
      .send({
        name: '',
        email: 'not-an-email',
        password: 'short',
      });

    expect(invalid.status).toBe(400);

    const protectedResponse = await request(app)
      .get('/api/projects');

    expect(protectedResponse.status).toBe(401);
  });

  it('limits project reads and writes to the authenticated owner', async () => {
    const owner = await createAccount();
    const other = await createAccount();

    const created = await authorized(owner.token)
      .post('/api/projects')
      .send({
        name: 'Owned project',
        description: 'Private project description',
      });

    expect(created.status).toBe(201);

    const projectId = created.body.data._id;

    expect(
      (await authorized(other.token)
        .get(`/api/projects/${projectId}`)).status
    ).toBe(404);

    expect(
      (await authorized(other.token)
        .patch(`/api/projects/${projectId}`)
        .send({ name: 'Stolen' })).status
    ).toBe(404);

    expect(
      (await authorized(other.token)
        .delete(`/api/projects/${projectId}`)).status
    ).toBe(404);

    expect(
      (await authorized(other.token)
        .get('/api/projects')).body.data
    ).toHaveLength(0);

    const updated = await authorized(owner.token)
      .patch(`/api/projects/${projectId}`)
      .send({
        name: 'Renamed project',
      });

    expect(updated.status).toBe(200);
    expect(updated.body.data.name).toBe('Renamed project');
  });

  it('supports issue creation, Kanban updates, filters, dashboard and activity', async () => {
    const account = await createAccount();

    const projectResponse = await authorized(account.token)
      .post('/api/projects')
      .send({ name: 'Board' });

    expect(projectResponse.status).toBe(201);

    const projectId = projectResponse.body.data._id;

    const issueResponse = await authorized(account.token)
      .post('/api/issues')
      .send({
        projectId,
        title: 'Fix authentication flow',
        description: 'Handle expired access tokens',
        type: 'bug',
        priority: 'high',
        dueDate: '2000-01-01T00:00:00.000Z',
      });

    expect(issueResponse.status).toBe(201);

    const issueId = issueResponse.body.data._id;

    const moved = await authorized(account.token)
      .patch(`/api/issues/${issueId}`)
      .send({
        status: 'In Progress',
      });

    expect(moved.status).toBe(200);
    expect(moved.body.data.status).toBe('In Progress');

    const filtered = await authorized(account.token)
      .get('/api/issues')
      .query({
        projectId,
        status: 'In Progress',
        search: 'authentication'
      });

    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.pagination.total).toBe(1);

    const dashboard = await authorized(account.token)
      .get('/api/dashboard');

    expect(dashboard.status).toBe(200);

    expect(dashboard.body.data).toMatchObject({
      projectCount: 1,
      issueCount: 1,
      byStatus: { 'In Progress': 1 },
    });

    expect(dashboard.body.data.overdueIssues).toHaveLength(1);

    expect(
      dashboard.body.data.recentActivity.length
    ).toBeGreaterThanOrEqual(3);

    const deleted = await authorized(account.token)
      .delete(`/api/issues/${issueId}`);

    expect(deleted.status).toBe(204);

    expect(
      (await authorized(account.token)
        .get(`/api/issues/${issueId}`)).status
    ).toBe(404);
  });

  it('prevents issue access through another user project', async () => {
    const owner = await createAccount();
    const other = await createAccount();

    const project = await authorized(owner.token)
      .post('/api/projects')
      .send({ name: 'Private board' });

    const issue = await authorized(owner.token)
      .post('/api/issues')
      .send({
        projectId: project.body.data._id,
        title: 'Private issue',
      });

    const issueId = issue.body.data._id;

    expect(
      (await authorized(other.token)
        .get(`/api/issues/${issueId}`)).status
    ).toBe(404);

    expect(
      (await authorized(other.token)
        .patch(`/api/issues/${issueId}`)
        .send({ status: 'Completed' })).status
    ).toBe(404);

    expect(
      (await authorized(other.token)
        .delete(`/api/issues/${issueId}`)).status
    ).toBe(404);

    expect(
      (await authorized(other.token)
        .post('/api/issues')
        .send({
          projectId: project.body.data._id,
          title: 'Injected issue',
        })).status
    ).toBe(404);

    expect(
      (await authorized(other.token)
        .get('/api/issues')
        .query({
          projectId: project.body.data._id,
        })).status
    ).toBe(404);
  });

  it('rejects unsupported issue statuses and prevents access with an invalid token', async () => {
    const account = await createAccount();

    const invalidStatus = await authorized(account.token)
      .post('/api/projects')
      .send({ name: 'Valid project' });

    const response = await authorized(account.token)
      .post('/api/issues')
      .send({
        projectId: invalidStatus.body.data._id,
        title: 'Invalid status',
        status: 'Blocked',
      });

    expect(response.status).toBe(400);

    const unauthorized = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid-token');

    expect(unauthorized.status).toBe(401);
  });
});