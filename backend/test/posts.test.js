import { ask, createUser, useTestDatabase } from './helpers.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { findHashtags, sanitizeHtml } from '../src/utils/richText.js';

describe('questions', () => {
  useTestDatabase();

  it('stores only the formatting of the editor', async () => {
    const student = await createUser();
    const post = await ask(
      student,
      '<p onclick="steal()">Hi <strong>all</strong><script>alert(1)</script><img src=x onerror=alert(1)></p>' +
        '<a href="javascript:alert(1)">one</a><a href="https://example.com" style="x">two</a><svg onload=alert(1)>'
    );
    assert.equal(
      post.body,
      '<p>Hi <strong>all</strong></p><a>one</a><a href="https://example.com">two</a>'
    );
  });

  it('neutralises disguised scripts', () => {
    const attacks = [
      '<a href="java&#x73;cript:alert(1)">x</a>',
      '<a href=" javascript:alert(1)">x</a>',
      '<a href="data:text/html,<script>alert(1)</script>">x</a>',
      '<a href=\'https://x.test" onmouseover="alert(1)\'>x</a>',
      '<scr<script>ipt>alert(1)</scr</script>ipt>',
      '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
      '<math><mi xlink:href="javascript:alert(1)">x</mi></math>',
    ];
    for (const attack of attacks) {
      assert.doesNotMatch(
        sanitizeHtml(attack),
        /<script|<iframe|<math|<[^>]*(javascript:|data:|"\s*on\w+=)/i,
        attack
      );
    }
  });

  it('rejects a question without words', async () => {
    const student = await createUser();
    for (const body of [
      '',
      '<p></p>',
      '<p>&nbsp; <br></p>',
      '<script>x</script>',
    ]) {
      await student.post('/api/posts/all', { body }).expect(400);
    }
  });

  it('finds hashtags in the text only', () => {
    assert.deepEqual(
      findHashtags(
        '<p>#DSA</p><p>exam #dsa #हिंदी it&#39;s</p><a href="https://x.test/#top">https://x.test/#top</a>'
      ),
      ['#dsa', '#हिंदी']
    );
  });

  it('counts and finds hashtags whatever their case', async () => {
    const student = await createUser();
    await ask(student, '<p>One #DSA</p>');
    await ask(student, '<p>Two #dsa #exams</p>');

    const top = await student.get('/api/posts/all/hashtags').expect(200);
    assert.equal(top.body.hashtags[0].postCount, 2);
    const found = await student.get('/api/posts/all?hashtag=Dsa').expect(200);
    assert.equal(found.body.posts.length, 2);
  });

  it('keeps one vote per student', async () => {
    const author = await createUser();
    const voter = await createUser();
    const url = `/api/posts/all/${(await ask(author, '<p>Hi</p>'))._id}/vote`;

    for (const vote of ['like', 'like', 'dislike', 'dislike']) {
      await voter.put(url, { vote }).expect(200);
    }
    const { body } = await voter.put(url, { vote: 'dislike' }).expect(200);
    assert.equal(body.post.likeCount, 0);
    assert.equal(body.post.dislikeCount, 1);
    assert.equal(body.post.myVote, 'dislike');
  });

  it('lets only the owner or an admin delete questions and answers', async () => {
    const [owner, other, admin] = [
      await createUser(),
      await createUser(),
      await createUser({ isAdmin: true }),
    ];
    const first = `/api/posts/all/${(await ask(owner, '<p>1</p>'))._id}`;
    const second = `/api/posts/all/${(await ask(owner, '<p>2</p>'))._id}`;
    const answered = await other
      .post(`${first}/answers`, { text: 'An answer' })
      .expect(201);
    const answer = `${first}/answers/${answered.body.post.answers[0]._id}`;

    await owner.delete(answer).expect(403);
    await other.delete(answer).expect(200);
    await other.delete(first).expect(403);
    await owner.delete(first).expect(200);
    await admin.delete(second).expect(200);
  });

  it('keeps college questions inside the college', async () => {
    const student = await createUser();
    const outsider = await createUser({ university: 'Another College' });
    const post = await ask(student, '<p>Only for us #hostel</p>', 'college');
    const url = `/api/posts/college/${post._id}`;

    const feed = await outsider.get('/api/posts/college').expect(200);
    assert.equal(feed.body.posts.length, 0);
    const profile = await outsider
      .get(`/api/posts/college?author=${student.id}`)
      .expect(200);
    assert.equal(profile.body.posts.length, 0);
    await outsider.put(`${url}/vote`, { vote: 'like' }).expect(404);
    await outsider.post(`${url}/answers`, { text: 'Hi' }).expect(404);
    await outsider.post(`${url}/report`).expect(404);
  });

  it('loads older questions page by page', async () => {
    const student = await createUser();
    for (let i = 1; i <= 11; i += 1) await ask(student, `<p>${i}</p>`);

    const first = (await student.get('/api/posts/all')).body;
    assert.equal(first.posts.length, 10);
    const second = (
      await student.get(`/api/posts/all?before=${first.nextCursor}`)
    ).body;
    assert.deepEqual(
      second.posts.map(post => post.body),
      ['<p>1</p>']
    );
    assert.equal(second.nextCursor, null);
  });
});
