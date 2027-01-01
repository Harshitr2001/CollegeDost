// Imported first by every test file, so these values are in place before config.js is read.
process.env.NODE_ENV = 'test';
process.env.DB_URL = 'mongodb://127.0.0.1:27017/collegedost_test';
process.env.JWT_SECRET = 'a-secret-that-is-only-used-in-automated-tests';
process.env.FRONTEND_URL = 'http://localhost:4182';

const fs = await import('node:fs/promises');
const { after, before, beforeEach } = await import('node:test');
const { default: mongoose } = await import('mongoose');
const { default: supertest } = await import('supertest');
const { createApp } = await import('../src/app.js');
const { config } = await import('../src/config.js');
const { connectDatabase, disconnectDatabase } =
  await import('../src/database.js');
const { User } = await import('../src/models/User.js');
const { signSessionToken } = await import('../src/utils/tokens.js');

export const PASSWORD = 'correct-horse';
export const COLLEGE = 'Test College';
export const api = supertest(createApp());

export const useTestDatabase = () => {
  before(async () => {
    await connectDatabase();
    await Promise.all(
      Object.values(mongoose.models).map(model => model.init())
    );
  });
  beforeEach(() =>
    Promise.all(Object.values(mongoose.models).map(model => model.deleteMany()))
  );
  after(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
    await fs.rm(config.storage.directory, { recursive: true, force: true });
  });
};

let counter = 0;

/** A verified student with shortcuts for requests that carry the login token. */
export const createUser = async (fields = {}) => {
  counter += 1;
  const user = await User.create({
    name: `Student ${counter}`,
    email: `student${counter}@college.test`,
    password: PASSWORD,
    university: COLLEGE,
    verified: true,
    ...fields,
  });
  const auth = ['Authorization', `Bearer ${signSessionToken(user)}`];
  return {
    user,
    id: user._id.toString(),
    get: url => api.get(url).set(...auth),
    post: (url, body) =>
      api
        .post(url)
        .set(...auth)
        .send(body),
    put: (url, body) =>
      api
        .put(url)
        .set(...auth)
        .send(body),
    delete: url => api.delete(url).set(...auth),
  };
};

export const ask = async (student, body, feed = 'all') => {
  const response = await student
    .post(`/api/posts/${feed}`, { body })
    .expect(201);
  return response.body.post;
};
