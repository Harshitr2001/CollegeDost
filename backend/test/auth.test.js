import {
  api,
  COLLEGE,
  createUser,
  PASSWORD,
  useTestDatabase,
} from './helpers.js';
import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { loadConfig } from '../src/config.js';
import { College } from '../src/models/College.js';
import { User } from '../src/models/User.js';
import { hashToken } from '../src/utils/tokens.js';

describe('accounts', () => {
  useTestDatabase();
  beforeEach(() =>
    College.create({ universityName: COLLEGE, universityAddress: 'Main Road' })
  );

  const details = {
    name: 'Kavya',
    email: 'Kavya@College.test',
    password: PASSWORD,
    university: COLLEGE,
  };
  const login = (password = PASSWORD) =>
    api.post('/api/auth/login').send({ email: 'kavya@college.test', password });

  it('requires a verified email before login', async () => {
    const signup = await api.post('/api/auth/signup').send(details).expect(201);
    assert.deepEqual(Object.keys(signup.body), ['message']);
    await login().expect(403);

    await User.updateOne({}, { verifyEmailToken: hashToken('emailed-token') });
    await api
      .post('/api/auth/verify-email')
      .send({ token: 'wrong' })
      .expect(400);
    await api
      .post('/api/auth/verify-email')
      .send({ token: 'emailed-token' })
      .expect(200);

    const { body } = await login().expect(200);
    assert.deepEqual(Object.keys(body.user).sort(), [
      '_id',
      'avatar',
      'email',
      'isAdmin',
      'name',
      'university',
    ]);
  });

  it('ignores an admin flag and rejects unknown colleges at signup', async () => {
    await api
      .post('/api/auth/signup')
      .send({ ...details, isAdmin: true, verified: true })
      .expect(201);
    const user = await User.findOne();
    assert.equal(user.isAdmin, false);
    assert.equal(user.verified, false);

    await api
      .post('/api/auth/signup')
      .send({ ...details, email: 'x@college.test', university: 'Made up' })
      .expect(400);
  });

  it('accepts a reset link once, before it expires, and ends old sessions', async () => {
    const student = await createUser({ email: 'kavya@college.test' });
    const reset = { token: 'emailed-token', password: 'a-new-password' };
    const setExpiry = date =>
      User.updateOne(
        {},
        {
          resetPasswordToken: hashToken(reset.token),
          resetPasswordExpire: date,
        }
      );

    await setExpiry(new Date(Date.now() - 1000));
    await api.post('/api/auth/reset-password').send(reset).expect(400);

    await setExpiry(new Date(Date.now() + 60_000));
    await api.post('/api/auth/reset-password').send(reset).expect(200);
    await api.post('/api/auth/reset-password').send(reset).expect(400);

    await student.get('/api/auth/me').expect(401);
    await login().expect(401);
    await login(reset.password).expect(200);
  });

  it('gives the same answer for known and unknown emails', async () => {
    await createUser({ email: 'kavya@college.test' });
    const [known, unknown] = await Promise.all(
      ['kavya@college.test', 'nobody@college.test'].map(email =>
        api.post('/api/auth/forgot-password').send({ email }).expect(200)
      )
    );
    assert.deepEqual(known.body, unknown.body);
  });

  it('refuses to start in production without email and storage keys', () => {
    const env = {
      NODE_ENV: 'production',
      DB_URL: 'mongodb://127.0.0.1/collegedost_test',
      JWT_SECRET: 'x'.repeat(32),
      FRONTEND_URL: 'https://collegedost.test',
    };
    assert.throws(() => loadConfig(env), /Email is missing/);
    assert.throws(
      () => loadConfig({ ...env, SMTP_EMAIL: 'a@b.test', SMTP_PASSWORD: 'x' }),
      /Cloudinary is missing/
    );
  });
});
