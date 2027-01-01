/** Avatars a student can pick. The images are part of the web app, in public/avatars. */
export const AVATARS = Array.from(
  { length: 12 },
  (_, index) => `/avatars/${index + 1}.png`
);
