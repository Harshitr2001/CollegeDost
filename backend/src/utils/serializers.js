const includesId = (list, id) => list.some(item => item.equals(id));

/** What one student may know about another. */
export const serializeAuthor = user =>
  user
    ? {
        _id: user._id,
        name: user.name,
        university: user.university,
        avatar: user.avatar,
      }
    : { _id: null, name: 'Deleted user' };

export const AUTHOR_FIELDS = 'name university avatar';

/** The signed-in user's own account. */
export const serializeAccount = user => ({
  ...serializeAuthor(user),
  email: user.email,
  isAdmin: user.isAdmin,
});

export const serializeProfile = (user, viewer, postCount) => ({
  ...serializeAuthor(user),
  postCount,
  followerCount: user.followers.length,
  followingCount: user.following.length,
  isFollowing: includesId(user.followers, viewer._id),
  isBlocked: includesId(viewer.blockedUsers, user._id),
});

const canDelete = (authorId, viewer) =>
  viewer.isAdmin || Boolean(authorId?.equals(viewer._id));

const getVote = (post, viewer) => {
  if (includesId(post.likes, viewer._id)) return 'like';
  if (includesId(post.dislikes, viewer._id)) return 'dislike';
  return 'none';
};

/** Expects postedBy and comments.commentedBy to be populated. */
export const serializePost = (post, viewer) => ({
  _id: post._id,
  body: post.body,
  photo: post.photo || null,
  hashtags: post.hashtag,
  university: post.university,
  createdAt: post.createdAt,
  postedBy: serializeAuthor(post.postedBy),
  likeCount: post.likes.length,
  dislikeCount: post.dislikes.length,
  myVote: getVote(post, viewer),
  canDelete: canDelete(post.postedBy?._id, viewer),
  answers: post.comments
    .filter(
      ({ commentedBy }) =>
        !commentedBy || !includesId(viewer.blockedUsers, commentedBy._id)
    )
    .map(answer => ({
      _id: answer._id,
      text: answer.text,
      createdAt: answer.createdAt,
      postedBy: serializeAuthor(answer.commentedBy),
      canDelete: canDelete(answer.commentedBy?._id, viewer),
    })),
});

/** Expects resourceUploaderName to be populated. */
export const serializeResource = (resource, viewer) => ({
  _id: resource._id,
  name: resource.resourcesname,
  // Links saved before links were checked could hold any address.
  url: /^https?:\/\//i.test(resource.resourceUrl) ? resource.resourceUrl : null,
  file: resource.file?.id
    ? { name: resource.file.name, size: resource.file.size }
    : null,
  createdAt: resource.createdAt,
  uploadedBy: serializeAuthor(resource.resourceUploaderName),
  canDelete: canDelete(resource.resourceUploaderName?._id, viewer),
});

export const serializeCollege = college => ({
  _id: college._id,
  name: college.universityName,
  address: college.universityAddress,
});

/** Expects postedBy to be populated. */
export const serializeReport = report => ({
  _id: report._id,
  postId: report.postId,
  feed: report.university ? 'college' : 'all',
  body: report.body,
  photo: report.photo || null,
  createdAt: report.createdAt,
  postedBy: serializeAuthor(report.postedBy),
});
