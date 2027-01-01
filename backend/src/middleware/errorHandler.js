export const notFound = (req, res) => res.status(404).json({ success: false, message: 'Route not found' });

export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;
  if (err.name === 'ZodError') {
    status = 400;
    message = err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ');
  } else if (err.code === 11000) {
    status = 409;
    message = 'That email is already registered';
  }
  if (status >= 500) { console.error(err); message = 'Internal server error'; }
  res.status(status).json({ success: false, message });
}
