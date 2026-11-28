import { AppError } from '../utils/AppError.js';

/**
 * Validate req.body, req.query, or req.params against a Zod schema.
 */
export function validateRequest(schema, source = 'body') {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError('Request validation failed.', 400, 'VALIDATION_ERROR', details));
    }
    req[source] = parsed.data;
    return next();
  };
}
