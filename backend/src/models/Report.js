import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    postId: { type: String, required: true, index: true },
    // True when the post is in a college feed, false when it is in the All India feed.
    university: { type: Boolean, default: false },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // A copy of the post as it was when it was reported.
    body: { type: String, required: true },
    photo: String,
  },
  { timestamps: true }
);

// The model keeps its first name, so existing data stays in the same collection.
export const Report = mongoose.model('AdminPosts', reportSchema);
