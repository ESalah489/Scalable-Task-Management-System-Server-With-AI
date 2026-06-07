const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  
  // Handle specific error types
  if (err.message === 'Title and description are required') {
    return res.status(400).json({
      error: 'Validation Error',
      message: err.message
    });
  }
  
  if (err.message === 'Task not found') {
    return res.status(404).json({
      error: 'Not Found',
      message: err.message
    });
  }
  
  if (err.message.includes('Invalid status')) {
    return res.status(400).json({
      error: 'Validation Error',
      message: err.message
    });
  }
  
  if (err.message === 'Search term is required') {
    return res.status(400).json({
      error: 'Validation Error',
      message: err.message
    });
  }
  
  // Default error
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
};

module.exports = errorHandler;