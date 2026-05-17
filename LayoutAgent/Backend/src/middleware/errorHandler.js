export function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  console.error(`[Error ${status}] ${req.method} ${req.url} -`, err.message);
  if (process.env.NODE_ENV === 'development' && err.stack) {
    console.error(err.stack);
  }
  res.status(status).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}
