import { api, ask, createUser, useTestDatabase } from './helpers.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AllPost } from '../src/models/Post.js';
import { Report } from '../src/models/Report.js';
import { User } from '../src/models/User.js';

describe('people and admins', () => {
  useTestDatabase();

  it('requires a login everywhere except the college list', async () => {
    for (const url of [
      '/api/posts/all',
      '/api/resources',
      '/api/users?search=a',
      '/api/admin/reports',
    ]) {
      await api.get(url).expect(401);
    }
    await api.get('/api/colleges').expect(200);
  });

  it('never shows emails or passwords of other students', async () => {
    const student = await createUser();
    const other = await createUser({ name: 'Arjun' });
    await ask(other, '<p>Hello</p>');

    const responses = await Promise.all([
      student.get('/api/users?search=arj'),
      student.get(`/api/users/${other.id}`),
      student.get('/api/posts/all'),
    ]);
    assert.equal(responses[0].body.users.length, 1);
    for (const { text } of responses) {
      assert.doesNotMatch(text, /@college\.test|password|token|\$2[aby]\$/i);
    }
  });

  it('follows and unfollows once, and not oneself', async () => {
    const student = await createUser();
    const other = await createUser();
    const url = `/api/users/${other.id}/follow`;

    await student.put(url).expect(200);
    const { body } = await student.put(url).expect(200);
    assert.equal(body.user.followerCount, 1);
    assert.equal(body.user.isFollowing, true);
    assert.equal((await student.delete(url)).body.user.followerCount, 0);
    await student.put(`/api/users/${student.id}/follow`).expect(400);
  });

  it('hides questions and answers of a blocked student', async () => {
    const student = await createUser();
    const blocked = await createUser();
    const post = await ask(student, '<p>Mine</p>');
    await ask(blocked, '<p>Theirs</p>');
    await blocked.post(`/api/posts/all/${post._id}/answers`, { text: 'Hi' });

    await student.put(`/api/users/${blocked.id}/block`).expect(200);
    const hidden = (await student.get('/api/posts/all')).body.posts;
    assert.equal(hidden.length, 1);
    assert.equal(hidden[0].answers.length, 0);

    await student.delete(`/api/users/${blocked.id}/block`).expect(200);
    assert.equal((await student.get('/api/posts/all')).body.posts.length, 2);
  });

  it('keeps admin actions away from students', async () => {
    const student = await createUser();
    const other = await createUser();

    await student.get('/api/admin/reports').expect(403);
    await student.get('/api/admin/users').expect(403);
    await student.delete(`/api/admin/users/${other.id}`).expect(403);
    await student
      .post('/api/colleges', { name: 'New', address: 'Road' })
      .expect(403);
  });

  it('lists a reported question once and clears it with the question', async () => {
    const author = await createUser();
    const reporter = await createUser();
    const admin = await createUser({
      isAdmin: true,
      university: 'Head Office',
    });
    const post = await ask(author, '<p>Spam</p>', 'college');
    const url = `/api/posts/college/${post._id}`;

    await reporter.post(`${url}/report`).expect(201);
    await admin.post(`${url}/report`).expect(201);
    const { reports } = (await admin.get('/api/admin/reports')).body;
    assert.equal(reports.length, 1);
    assert.equal(reports[0].postedBy.name, author.user.name);

    await admin.delete(url).expect(200);
    assert.equal(await Report.countDocuments(), 0);
  });

  it('removes everything a deleted student left behind', async () => {
    const admin = await createUser({ isAdmin: true });
    const student = await createUser();
    const spammer = await createUser();
    const post = await ask(student, '<p>Mine</p>');
    const url = `/api/posts/all/${post._id}`;
    await ask(spammer, '<p>Theirs</p>');
    await spammer.post(`${url}/answers`, { text: 'Spam' });
    await spammer.put(`${url}/vote`, { vote: 'like' });
    await spammer.put(`/api/users/${student.id}/follow`);

    await admin.delete(`/api/admin/users/${admin.id}`).expect(403);
    await admin.delete(`/api/admin/users/${spammer.id}`).expect(200);

    const posts = await AllPost.find();
    assert.equal(posts.length, 1);
    assert.equal(posts[0].comments.length, 0);
    assert.equal(posts[0].likes.length, 0);
    assert.equal((await User.findById(student.id)).followers.length, 0);
    await spammer.get('/api/auth/me').expect(401);
  });
});
