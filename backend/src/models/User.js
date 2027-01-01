import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { AVATARS } from '../utils/constants.js';

const SALT_ROUNDS = 10;
const userList = [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }];

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: { type: String, required: true, select: false },
  name: { type: String, required: true, trim: true },
  avatar: { type: String, default: AVATARS[1] },
  university: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  verified: { type: Boolean, default: false },

  followers: userList,
  following: userList,
  blockedUsers: userList,

  // Raised when the password changes, which ends every session opened before.
  tokenVersion: { type: Number, default: 0 },
  // Only hashes of the emailed tokens are stored.
  verifyEmailToken: { type: String, select: false },
  verifyEmailExpire: { type: Date, select: false },
  resetPasswordToken: { type: String, select: false },
  resetPasswordExpire: { type: Date, select: false },
});

userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  }
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

export const User = mongoose.model('User', userSchema);
