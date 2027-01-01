import { ApiError } from '../utils/ApiError.js';

/** Replaces req.body with the parsed value, so controllers only see known fields. */
export const validateBody = schema => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    throw new ApiError(400, result.error.issues[0].message);
  }
  req.body = result.data;
  next();
};
