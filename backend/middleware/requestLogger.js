export const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;
  const userAgent = req.get('User-Agent') || 'Unknown';

  console.log(`[${timestamp}] ${method} ${url} - ${userAgent}`);

  // Log request body for POST/PUT requests (except sensitive data)
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    const logBody = { ...req.body };
    
    // Hide sensitive information
    if (logBody.aadhaarNumber) {
      logBody.aadhaarNumber = '****' + logBody.aadhaarNumber.slice(-4);
    }
    if (logBody.otp) {
      logBody.otp = '******';
    }
    
    console.log(`Request Body:`, logBody);
  }

  next();
};
