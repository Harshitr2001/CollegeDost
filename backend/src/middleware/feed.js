import { AllPost, CollegePost } from '../models/Post.js';
import { ApiError } from '../utils/ApiError.js';

const feeds = {
  all: { Post: AllPost, isCollege: false },
  college: { Post: CollegePost, isCollege: true },
};

export const loadFeed = (req, res, next) => {
  if (!Object.hasOwn(feeds, req.params.feed)) {
    throw new ApiError(404, 'Not found');
  }
  req.feed = feeds[req.params.feed];
  next();
};

/** Students reach posts of their own college only. Admins reach all, to handle reports. */
export const loadPost = async (req, res, next) => {
  const { Post, isCollege } = req.feed;
  const scope =
    isCollege && !req.user.isAdmin ? { university: req.user.university } : {};

  req.post = await Post.findOne({ _id: req.params.id, ...scope });
  if (!req.post) throw new ApiError(404, 'This question no longer exists');
  next();
};
