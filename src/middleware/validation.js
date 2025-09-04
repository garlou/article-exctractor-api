import Joi from 'joi';
import logger from '../utils/logger.js';

// Validation schemas
const extractSchema = Joi.object({
  url: Joi.string().uri().required().messages({
    'string.uri': 'URL must be a valid URI',
    'any.required': 'URL is required'
  }),
  parserOptions: Joi.object().optional(),
  requestOptions: Joi.object().optional()
});

const extractFromHtmlSchema = Joi.object({
  html: Joi.string().required().messages({
    'any.required': 'HTML content is required'
  }),
  url: Joi.string().uri().optional().messages({
    'string.uri': 'URL must be a valid URI'
  }),
  parserOptions: Joi.object().optional()
});

/**
 * Validation middleware factory
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      logger.warn('Validation error', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
        errors: errorDetails
      });

      return res.status(400).json({
        error: 'Validation failed',
        message: 'Request data is invalid',
        details: errorDetails
      });
    }

    req.body = value;
    next();
  };
};

/**
 * URL validation middleware for query parameters
 */
const validateUrl = (req, res, next) => {
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({
      error: 'Missing URL parameter',
      message: 'URL query parameter is required'
    });
  }

  const { error } = Joi.string().uri().validate(url);
  if (error) {
    logger.warn('Invalid URL in query', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      url: url
    });

    return res.status(400).json({
      error: 'Invalid URL',
      message: 'URL parameter must be a valid URI'
    });
  }

  next();
};

export {
  validate,
  validateUrl,
  extractSchema,
  extractFromHtmlSchema
};
