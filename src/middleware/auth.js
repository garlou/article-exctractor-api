import config from '../config/index.js';
import logger from '../utils/logger.js';

/**
 * API Key authentication middleware
 */
const authenticateApiKey = (req, res, next) => {
  if (!config.security.apiKeyRequired) {
    return next();
  }

  const apiKey = req.headers['x-api-key'] || req.query.apiKey;

  if (!apiKey) {
    logger.warn('API key missing', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path
    });
    return res.status(401).json({
      error: 'API key required',
      message: 'Please provide an API key in the X-API-Key header or apiKey query parameter'
    });
  }

  if (apiKey !== config.security.apiKey) {
    logger.warn('Invalid API key', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path
    });
    return res.status(403).json({
      error: 'Invalid API key',
      message: 'The provided API key is invalid'
    });
  }

  next();
};

export {
  authenticateApiKey
};
