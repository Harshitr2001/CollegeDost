import mongoose from 'mongoose';
import { IGNORE_CASE } from '../models/Post.js';
import { Report } from '../models/Report.js';
import { AUTHORS, deletePost, presentPost } from '../services/posts.js';
import { removePhoto, savePhoto } from '../services/storage.js';
import { ApiError } from '../utils/ApiError.js';
import { findHashtags } from '../utils/richText.js';
import { queryText } from '../utils/search.js';
import { serializePost } from '../utils/serializers.js';

const PAGE_SIZE = 10;
const TOP_HASHTAGS = 5;

const isId = value =>
  typeof value === 'string' && mongoose.isObjectIdOrHexString(value);

export const listPosts = async (req, res) => {
  const { Post, isCollege } = req.feed;
  const { author, before } = req.query;
  const hashtag = queryText(req.query.hashtag);

  const filter = { postedBy: { $nin: req.user.blockedUsers } };
  if (isCollege) filter.university = req.user.university;
  if (hashtag) filter.hashtag = `#${hashtag}`;
  if (isId(author)) filter.postedBy = author;
  if (isId(before)) filter._id = { $lt: before };

  const posts = await Post.find(filter)
    .collation(hashtag ? IGNORE_CASE : undefined)
    .sort({ _id: -1 })
    .limit(PAGE_SIZE + 1)
    .populate(AUTHORS);
  const page = posts.slice(0, PAGE_SIZE);

  res.json({
    posts: page.map(post => serializePost(post, req.user)),
    nextCursor: posts.length > PAGE_SIZE ? page.at(-1)._id : null,
  });
};

export const listTopHashtags = async (req, res) => {
  const { Post, isCollege } = req.feed;
  const hashtags = await Post.aggregate([
    { $match: isCollege ? { university: req.user.university } : {} },
    { $unwind: '$hashtag' },
    { $group: { _id: '$hashtag', postCount: { $sum: 1 } } },
    { $sort: { postCount: -1, _id: 1 } },
    { $limit: TOP_HASHTAGS },
  ]).collation(IGNORE_CASE);

  res.json({
    hashtags: hashtags.map(({ _id, postCount }) => ({ name: _id, postCount })),
  });
};

export const createPost = async (req, res) => {
  const { Post, isCollege } = req.feed;
  const photo = req.file && (await savePhoto(req.file));

  try {
    const post = await Post.create({
      body: req.body.body,
      hashtag: findHashtags(req.body.body),
      postedBy: req.user._id,
      photo: photo?.url,
      photoId: photo?.id,
      ...(isCollege && { university: req.user.university }),
    });
    res.status(201).json({
      message: 'Question posted',
      post: await presentPost(post, req.user),
    });
  } catch (error) {
    await removePhoto(photo?.id);
    throw error;
  }
};

export const removePost = async (req, res) => {
  if (!req.user.isAdmin && !req.post.postedBy?.equals(req.user._id)) {
    throw new ApiError(403, 'You can only delete your own questions');
  }
  await deletePost(req.post);
  res.json({ message: 'Question deleted' });
};

const voteChanges = id => ({
  like: { $addToSet: { likes: id }, $pull: { dislikes: id } },
  dislike: { $addToSet: { dislikes: id }, $pull: { likes: id } },
  none: { $pull: { likes: id, dislikes: id } },
});

const updatePost = async (req, change) => {
  const post = await req.feed.Post.findByIdAndUpdate(req.post._id, change, {
    returnDocument: 'after',
  });
  if (!post) throw new ApiError(404, 'This question no longer exists');
  return presentPost(post, req.user);
};

export const vote = async (req, res) => {
  const change = voteChanges(req.user._id)[req.body.vote];
  res.json({ post: await updatePost(req, change) });
};

export const addAnswer = async (req, res) => {
  const post = await updatePost(req, {
    $push: {
      comments: { text: req.body.text, commentedBy: req.user._id },
    },
  });
  res.status(201).json({ message: 'Answer added', post });
};

export const removeAnswer = async (req, res) => {
  const answer = req.post.comments.id(req.params.answerId);
  if (!answer) throw new ApiError(404, 'This answer no longer exists');
  if (!req.user.isAdmin && !answer.commentedBy?.equals(req.user._id)) {
    throw new ApiError(403, 'You can only delete your own answers');
  }

  const post = await updatePost(req, {
    $pull: { comments: { _id: answer._id } },
  });
  res.json({ message: 'Answer deleted', post });
};

export const reportPost = async (req, res) => {
  const { _id, body, photo, postedBy } = req.post;
  // Several reports of one post stay one entry for the admins.
  await Report.updateOne(
    { postId: _id.toString() },
    {
      $setOnInsert: {
        body,
        photo,
        postedBy,
        university: req.feed.isCollege,
      },
    },
    { upsert: true }
  );
  res.status(201).json({ message: 'Question reported to the admins' });
};
