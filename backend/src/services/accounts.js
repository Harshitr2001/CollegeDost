import { AllPost, CollegePost } from '../models/Post.js';
import { Report } from '../models/Report.js';
import { Resource } from '../models/Resource.js';
import { User } from '../models/User.js';
import { createLinkToken } from '../utils/tokens.js';
import { sendVerificationEmail } from './mail.js';
import { deletePost } from './posts.js';
import { removeDocument } from './storage.js';

const VERIFICATION_LIFETIME = 24 * 60 * 60 * 1000;

export const startEmailVerification = async user => {
  const { token, hash } = createLinkToken();
  user.verifyEmailToken = hash;
  user.verifyEmailExpire = new Date(Date.now() + VERIFICATION_LIFETIME);
  await user.save();
  await sendVerificationEmail(user.email, token);
};

/** Removes the account and everything that points to it. */
export const deleteAccount = async user => {
  const id = user._id;

  for (const Post of [AllPost, CollegePost]) {
    const posts = await Post.find({ postedBy: id });
    await Promise.all(posts.map(deletePost));
    await Post.updateMany(
      {
        $or: [{ likes: id }, { dislikes: id }, { 'comments.commentedBy': id }],
      },
      { $pull: { likes: id, dislikes: id, comments: { commentedBy: id } } }
    );
  }

  const resources = await Resource.find({ resourceUploaderName: id });
  await Resource.deleteMany({ resourceUploaderName: id });
  await Promise.all(resources.map(({ file }) => removeDocument(file?.id)));

  await Report.deleteMany({ postedBy: id });
  await User.updateMany(
    { $or: [{ followers: id }, { following: id }, { blockedUsers: id }] },
    { $pull: { followers: id, following: id, blockedUsers: id } }
  );
  await user.deleteOne();
};
