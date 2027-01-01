import { College } from '../models/College.js';
import { User } from '../models/User.js';
import { startEmailVerification } from '../services/accounts.js';
import { sendPasswordResetEmail } from '../services/mail.js';
import { ApiError } from '../utils/ApiError.js';
import { serializeAccount } from '../utils/serializers.js';
import {
  createLinkToken,
  hashToken,
  signSessionToken,
} from '../utils/tokens.js';

const RESET_LIFETIME = 15 * 60 * 1000;

export const signup = async (req, res) => {
  const { name, email, password, university, avatar } = req.body;

  if (!(await College.exists({ universityName: university }))) {
    throw new ApiError(400, 'Please choose a college from the list');
  }
  if (await User.exists({ email })) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = new User({ name, email, password, university, avatar });
  await startEmailVerification(user);

  res.status(201).json({
    message: 'Account created. Open the link in your email to verify it.',
  });
};

export const verifyEmail = async (req, res) => {
  const user = await User.findOne({
    verifyEmailToken: hashToken(req.body.token),
    verifyEmailExpire: { $gt: new Date() },
  });
  if (!user) {
    throw new ApiError(400, 'This verification link is invalid or has expired');
  }

  user.verified = true;
  user.verifyEmailToken = undefined;
  user.verifyEmailExpire = undefined;
  await user.save();

  res.json({ message: 'Email verified. You can log in now.' });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }
  if (!user.verified) {
    await startEmailVerification(user);
    throw new ApiError(
      403,
      'Your email is not verified yet. We have sent you a new link.'
    );
  }

  res.json({
    message: `Welcome back, ${user.name}`,
    token: signSessionToken(user),
    user: serializeAccount(user),
  });
};

export const getAccount = (req, res) => {
  res.json({ user: serializeAccount(req.user) });
};

export const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (user) {
    const { token, hash } = createLinkToken();
    user.resetPasswordToken = hash;
    user.resetPasswordExpire = new Date(Date.now() + RESET_LIFETIME);
    await user.save();
    await sendPasswordResetEmail(user.email, token);
  }

  // The same answer either way, so this form does not reveal who has an account.
  res.json({
    message: 'If that email has an account, a reset link is on its way.',
  });
};

export const resetPassword = async (req, res) => {
  const user = await User.findOne({
    resetPasswordToken: hashToken(req.body.token),
    resetPasswordExpire: { $gt: new Date() },
  });
  if (!user) {
    throw new ApiError(400, 'This reset link is invalid or has expired');
  }

  user.password = req.body.password;
  user.tokenVersion += 1;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  // Opening the link proves that the address belongs to the user.
  user.verified = true;
  await user.save();

  res.json({ message: 'Password changed. Please log in.' });
};
