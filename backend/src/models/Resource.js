import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema(
  {
    resourcesname: { type: String, required: true, trim: true },
    resourceUniversityName: { type: String, required: true, index: true },
    resourceUploaderName: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    // A resource is either a link or an uploaded file.
    resourceUrl: String,
    file: { _id: false, type: { id: String, name: String, size: Number } },
  },
  { timestamps: true }
);

export const Resource = mongoose.model('Resources', resourceSchema);
