import mongoose from 'mongoose';

const collegeSchema = new mongoose.Schema({
  universityName: { type: String, required: true, unique: true, trim: true },
  universityAddress: { type: String, required: true, trim: true },
});

// The model keeps its first name, so existing data stays in the same collection.
export const College = mongoose.model('university', collegeSchema);
