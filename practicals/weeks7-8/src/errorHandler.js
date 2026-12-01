module.exports = function errorHandler(error, _request, response, next) {
  if (response.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') return response.status(400).json({ message: 'Invalid JSON' });
  if (error.status && error.status < 500) return response.status(error.status).json({ message: error.message });
  console.error(error);
  return response.status(500).json({ message: 'Something went wrong' });
};
