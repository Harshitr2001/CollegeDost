import { AllPost, CollegePost } from '../models/Post.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { contains, queryText } from '../utils/search.js';
import {
  AUTHOR_FIELDS,
  serializeAuthor,
  serializeProfile,
} from '../utils/serializers.js';

const MAX_RESULTS = 50;

const findUser = async id => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'This user no longer exists');
  return user;
};

/** The other person in a follow or block request. */
const findOther = async req => {
  if (req.user._id.equals(req.params.id)) {
    throw new ApiError(400, 'You cannot do this with your own account');
  }
  return findUser(req.params.id);
};

const presentProfile = async (userId, viewerId) => {
  const [user, viewer, ...postCounts] = await Promise.all([
    findUser(userId),
    findUser(viewerId),
    AllPost.countDocuments({ postedBy: userId }),
    CollegePost.countDocuments({ postedBy: userId }),
  ]);
  return serializeProfile(user, viewer, postCounts[0] + postCounts[1]);
};

export const searchUsers = async (req, res) => {
  const search = queryText(req.query.search);
  const users = search
    ? await User.find({ name: contains(search), _id: { $ne: req.user._id } })
        .select(AUTHOR_FIELDS)
        .sort({ name: 1 })
        .limit(MAX_RESULTS)
    : [];
  res.json({ users: users.map(serializeAuthor) });
};

export const getProfile = async (req, res) => {
  res.json({ user: await presentProfile(req.params.id, req.user._id) });
};

const setFollowing = operator => async (req, res) => {
  const other = await findOther(req);
  await Promise.all([
    User.updateOne(
      { _id: other._id },
      { [operator]: { followers: req.user._id } }
    ),
    User.updateOne(
      { _id: req.user._id },
      { [operator]: { following: other._id } }
    ),
  ]);
  res.json({ user: await presentProfile(other._id, req.user._id) });
};

const setBlocked = operator => async (req, res) => {
  const other = await findOther(req);
  await User.updateOne(
    { _id: req.user._id },
    { [operator]: { blockedUsers: other._id } }
  );
  res.json({ user: await presentProfile(other._id, req.user._id) });
};

export const follow = setFollowing('$addToSet');
export const unfollow = setFollowing('$pull');
export const block = setBlocked('$addToSet');
export const unblock = setBlocked('$pull');
