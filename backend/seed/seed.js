import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import { config } from '../src/config.js';
import { connectDatabase, disconnectDatabase } from '../src/database.js';
import { College } from '../src/models/College.js';
import { AllPost, CollegePost } from '../src/models/Post.js';
import { Report } from '../src/models/Report.js';
import { Resource } from '../src/models/Resource.js';
import { User } from '../src/models/User.js';
import { saveDocument, savePhoto } from '../src/services/storage.js';
import { AVATARS } from '../src/utils/constants.js';
import { findHashtags } from '../src/utils/richText.js';
import {
  colleges,
  DEMO_PASSWORD,
  follows,
  posts,
  resources,
  users,
} from './data.js';
import { createPdf } from './pdf.js';

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];
const HOUR = 60 * 60 * 1000;
const now = Date.now();

const assertLocal = () => {
  const { hostname, pathname } = new URL(config.databaseUrl);
  const isLocalDatabase =
    LOCAL_HOSTS.includes(hostname) && /^\/collegedost\b/.test(pathname);

  if (
    config.env !== 'development' ||
    config.storage.mode !== 'local' ||
    !isLocalDatabase
  ) {
    throw new Error(
      'The seed replaces all data. It only runs with NODE_ENV=development, local uploads and a local "collegedost" database.'
    );
  }
};

const clearData = async () => {
  await Promise.all(
    [User, College, AllPost, CollegePost, Report, Resource].map(model =>
      model.deleteMany()
    )
  );
  await fs.rm(config.storage.directory, { recursive: true, force: true });
};

const createUsers = async () => {
  const entries = await Promise.all(
    Object.entries(users).map(async ([key, { avatar, ...user }]) => [
      key,
      await User.create({
        ...user,
        email: `${key}@collegedost.test`,
        password: DEMO_PASSWORD,
        avatar: AVATARS[avatar - 1],
        verified: true,
      }),
    ])
  );
  return Object.fromEntries(entries);
};

const createFollows = async people => {
  for (const [follower, followed] of follows) {
    people[follower].following.push(people[followed]._id);
    people[followed].followers.push(people[follower]._id);
  }
  await Promise.all(Object.values(people).map(user => user.save()));
};

const createPosts = async people => {
  const toIds = (keys = []) => keys.map(key => people[key]._id);

  // One after another, because feeds are sorted by id.
  for (const { feed, by, hoursAgo, photo, reported, ...post } of posts) {
    const isCollege = feed === 'college';
    const createdAt = new Date(now - hoursAgo * HOUR);
    const saved =
      photo &&
      (await savePhoto({
        path: path.join(import.meta.dirname, 'assets', photo),
        extension: path.extname(photo),
      }));

    const created = await (isCollege ? CollegePost : AllPost).create({
      body: post.body,
      hashtag: findHashtags(post.body),
      photo: saved?.url,
      photoId: saved?.id,
      postedBy: people[by]._id,
      university: isCollege ? people[by].university : undefined,
      likes: toIds(post.likes),
      dislikes: toIds(post.dislikes),
      comments: post.answers.map(([author, text], index) => ({
        text,
        commentedBy: people[author]._id,
        createdAt: new Date(createdAt.getTime() + (index + 1) * HOUR),
      })),
      createdAt,
    });

    if (reported) {
      await Report.create({
        postId: created._id.toString(),
        university: isCollege,
        postedBy: created.postedBy,
        body: created.body,
      });
    }
  }
};

const createResources = async people => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'collegedost-'));

  for (const { name, by, url, fileName, lines } of resources) {
    let file;
    if (fileName) {
      const source = path.join(directory, fileName);
      const content = createPdf(name, lines);
      await fs.writeFile(source, content);
      file = {
        id: await saveDocument({ path: source, extension: '.pdf' }),
        name: fileName,
        size: content.length,
      };
    }
    await Resource.create({
      resourcesname: name,
      resourceUniversityName: people[by].university,
      resourceUploaderName: people[by]._id,
      resourceUrl: url,
      file,
    });
  }

  await fs.rm(directory, { recursive: true });
};

assertLocal();
await connectDatabase();
await clearData();
await College.insertMany(colleges);
const people = await createUsers();
await createFollows(people);
await createPosts(people);
await createResources(people);

console.log(`Seeded "${mongoose.connection.name}". Demo logins:`);
console.table(
  Object.values(people).map(({ email, university, isAdmin }) => ({
    email,
    password: DEMO_PASSWORD,
    college: university,
    role: isAdmin ? 'admin' : 'student',
  }))
);
await disconnectDatabase();
