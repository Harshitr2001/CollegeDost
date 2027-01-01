import { z } from 'zod';
import { AVATARS } from './constants.js';
import { sanitizeHtml, toPlainText } from './richText.js';

const text = (label, max) =>
  z
    .string(`${label} is required`)
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

const email = z
  .string('Email is required')
  .trim()
  .toLowerCase()
  .pipe(z.email('Please enter a valid email address'));

const currentPassword = z
  .string('Password is required')
  .min(1, 'Password is required');

// bcrypt ignores everything after 72 bytes.
const newPassword = z
  .string('Password is required')
  .min(8, 'Password must be at least 8 characters')
  .refine(
    value => Buffer.byteLength(value) <= 72,
    'Password must be at most 72 characters'
  );

const linkToken = z
  .string('The link is not valid')
  .min(1, 'The link is not valid');

export const signupSchema = z.object({
  name: text('Name', 80),
  email,
  password: newPassword,
  university: text('College', 150),
  avatar: z.enum(AVATARS, 'Please choose one of the avatars').optional(),
});

export const loginSchema = z.object({ email, password: currentPassword });

export const tokenSchema = z.object({ token: linkToken });

export const emailSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  token: linkToken,
  password: newPassword,
});

export const collegeSchema = z.object({
  name: text('College name', 150),
  address: text('Address', 250),
});

export const postSchema = z.object({
  body: z
    .string('Write your question first')
    .max(20_000, 'The question is too long')
    .transform(sanitizeHtml)
    .refine(toPlainText, 'Write your question first'),
});

export const answerSchema = z.object({ text: text('Answer', 2000) });

export const voteSchema = z.object({
  vote: z.enum(['like', 'dislike', 'none'], 'The vote is not valid'),
});

export const resourceSchema = z.object({
  name: text('Resource name', 150),
  url: z
    .union(
      [
        z.literal('').transform(() => undefined),
        z.url({
          protocol: /^https?$/,
          error: 'The link must start with http:// or https://',
        }),
      ],
      'The link must start with http:// or https://'
    )
    .optional(),
});
