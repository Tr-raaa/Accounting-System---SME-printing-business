export function notFoundHandler(_req, res) {
  res.status(404).json({
    success: false,
    message: 'API route not found',
  });
}

export function errorHandler(err, _req, res, _next) {
  console.error('[API Error]', err.message);

  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}
