import { validateStudent } from '../utils/validators.js';

/**
 * Express middleware that validates the student payload on the request body.
 * Responds 400 with a field-keyed error map when invalid.
 */
export const validateStudentBody = (req, res, next) => {
  const { valid, errors } = validateStudent(req.body);
  if (!valid) {
    return res.status(400).json({
      message: 'Validation failed',
      errors,
    });
  }
  return next();
};
