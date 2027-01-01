import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;
const user = { type: ObjectId, ref: 'User' };

/** Makes "#DSA" and "#dsa" the same hashtag in queries that pass it. */
export const IGNORE_CASE = { locale: 'en', strength: 2 };

const createPostSchema = (extraFields = {}) => {
  const schema = new mongoose.Schema(
    {
      // HTML, always passed through utils/richText.js before it is stored.
      body: { type: String, required: true },
      photo: String,
      photoId: String,
      hashtag: [String],
      postedBy: user,
      likes: [user],
      dislikes: [user],
      comments: [
        {
          text: { type: String, required: true },
          commentedBy: user,
          createdAt: { type: Date, default: Date.now },
        },
      ],
      ...extraFields,
    },
    { timestamps: true }
  );
  schema.index({ hashtag: 1 }, { collation: IGNORE_CASE });
  schema.index({ postedBy: 1 });
  return schema;
};

/** Questions every student can see. */
export const AllPost = mongoose.model('AllPost', createPostSchema());

/** Questions only students of one college can see. */
export const CollegePost = mongoose.model(
  'UniversityPost',
  createPostSchema({
    university: { type: String, required: true, index: true },
  })
);
