import { Report } from '../models/Report.js';
import { AUTHOR_FIELDS, serializePost } from '../utils/serializers.js';
import { removePhoto } from './storage.js';

export const AUTHORS = [
  { path: 'postedBy', select: AUTHOR_FIELDS },
  { path: 'comments.commentedBy', select: AUTHOR_FIELDS },
];

export const presentPost = async (post, viewer) =>
  serializePost(await post.populate(AUTHORS), viewer);

export const deletePost = async post => {
  await post.deleteOne();
  await Report.deleteMany({ postId: post._id.toString() });
  await removePhoto(post.photoId);
};
