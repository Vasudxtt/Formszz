import multer from 'multer';

/** 404 handler for unmatched routes. */
export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

/**
 * Centralized error handler. Translates known error types into clean JSON.
 * Must be registered last (4 args so Express recognizes it).
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  // eslint-disable-next-line no-console
  console.error(err);

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Photo is too large (max 5 MB)'
        : `Upload error: ${err.message}`;
    return res.status(400).json({ message });
  }

  // Unique violation (e.g. duplicate admission_number race) -> 409
  if (err.code === '23505') {
    return res.status(409).json({ message: 'A record with this value already exists' });
  }

  const status = err.status || 500;
  return res.status(status).json({
    message: status === 500 ? 'Internal server error' : err.message,
  });
};
