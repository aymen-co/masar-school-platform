export function notFound(req, res) {
  res.status(404).json({ error: 'not_found' });
}

// Express error handler: unexpected errors become a generic 500 so internals
// never leak to clients.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error('[error]', err);
  res.status(500).json({ error: 'internal_error' });
}
