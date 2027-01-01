import { api, createUser, useTestDatabase } from './helpers.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createPdf } from '../seed/pdf.js';

const pdf = createPdf('Notes', ['Line one']);
const url = '/api/resources';

const upload = (student, content, fileName) =>
  student.post(url).field('name', 'Notes').attach('file', content, fileName);

describe('resources', () => {
  useTestDatabase();

  it('accepts a file only when its content matches its type', async () => {
    const student = await createUser();
    await upload(student, pdf, 'notes.pdf').expect(201);

    const html = Buffer.from('<script>alert(1)</script>');
    await upload(student, html, 'notes.html').expect(400);
    await upload(student, html, 'notes.pdf').expect(400);
    await upload(student, pdf, 'notes.pptx').expect(400);
    await upload(student, pdf, 'constructor').expect(400);
  });

  it('rejects files over 20 MB', async () => {
    const student = await createUser();
    const large = Buffer.concat([pdf, Buffer.alloc(20 * 1024 * 1024)]);
    await upload(student, large, 'large.pdf').expect(413);
  });

  it('accepts web links only', async () => {
    const student = await createUser();
    const send = link => student.post(url, { name: 'Link', url: link });

    await send('https://docs.python.org/3/').expect(201);
    await send('javascript:alert(1)').expect(400);
    await send('data:text/html,hi').expect(400);
    await send('').expect(400);
  });

  it('shares a file inside the college through a signed link', async () => {
    const student = await createUser();
    const classmate = await createUser();
    const outsider = await createUser({ university: 'Another College' });
    const { body } = await upload(student, pdf, 'notes.pdf').expect(201);
    const resource = `${url}/${body.resource._id}`;

    await outsider.post(`${resource}/download`).expect(404);
    const list = await outsider.get(url).expect(200);
    assert.equal(list.body.resources.length, 0);

    const link = (await classmate.post(`${resource}/download`).expect(200)).body
      .url;
    const file = await api.get(link).expect(200);
    assert.match(file.headers['content-disposition'], /attachment.*notes\.pdf/);
    assert.deepEqual(file.body, pdf);

    await api.get(`${resource}/file`).expect(403);
    const second = (await upload(student, pdf, 'other.pdf')).body.resource._id;
    await api.get(link.replace(body.resource._id, second)).expect(403);
  });

  it('lets only the uploader or an admin delete a resource', async () => {
    const student = await createUser();
    const classmate = await createUser();
    const { body } = await upload(student, pdf, 'notes.pdf').expect(201);
    const resource = `${url}/${body.resource._id}`;

    await classmate.delete(resource).expect(403);
    await student.delete(resource).expect(200);
  });
});
