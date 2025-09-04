import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';

import config from './config/index.js';
import logger from './utils/logger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Import routes
import articleRoutes from './routes/articleRoutes.js';
import healthRoutes from './routes/healthRoutes.js';

// Create Express app
const app = express();

// Trust proxy (important for rate limiting and IP detection behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false
}));

// CORS configuration
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key']
}));

// Compression middleware
app.use(compression());

// Request logging
app.use(morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    error: 'Too many requests',
    message: 'Rate limit exceeded. Please try again later.',
    retryAfter: Math.ceil(config.rateLimit.windowMs / 1000)
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('Rate limit exceeded', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path
    });
    res.status(429).json({
      error: 'Too many requests',
      message: 'Rate limit exceeded. Please try again later.',
      retryAfter: Math.ceil(config.rateLimit.windowMs / 1000)
    });
  }
});

app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check routes (before rate limiting for monitoring)
app.use('/health', healthRoutes);

// API routes
app.use('/api', articleRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Article Extractor API',
    version: '1.0.0',
    documentation: '/api/docs',
    health: '/health',
    endpoints: {
      extract: {
        method: 'POST',
        path: '/api/extract',
        description: 'Extract article from URL'
      },
      extractGet: {
        method: 'GET',
        path: '/api/extract?url=...',
        description: 'Extract article from URL (simple GET method)'
      },
      extractHtml: {
        method: 'POST',
        path: '/api/extract-html',
        description: 'Extract article from HTML content'
      }
    }
  });
});

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'Article Extractor API Documentation',
    version: '1.0.0',
    description: 'A production-ready API for extracting articles from URLs and HTML content',
    endpoints: [
      {
        path: '/api/extract',
        method: 'POST',
        description: 'Extract article from URL',
        parameters: {
          body: {
            url: { type: 'string', required: true, description: 'URL to extract article from' },
            parserOptions: { type: 'object', required: false, description: 'Parser configuration options' },
            requestOptions: { type: 'object', required: false, description: 'Request configuration options' }
          }
        },
        example: {
          url: 'https://example.com/article',
          parserOptions: {},
          requestOptions: {}
        }
      },
      {
        path: '/api/extract',
        method: 'GET',
        description: 'Extract article from URL (simple method)',
        parameters: {
          query: {
            url: { type: 'string', required: true, description: 'URL to extract article from' },
            parserOptions: { type: 'string', required: false, description: 'JSON string of parser options' },
            requestOptions: { type: 'string', required: false, description: 'JSON string of request options' }
          }
        },
        example: '/api/extract?url=https://example.com/article'
      },
      {
        path: '/api/extract-html',
        method: 'POST',
        description: 'Extract article from HTML content',
        parameters: {
          body: {
            html: { type: 'string', required: true, description: 'HTML content to extract article from' },
            url: { type: 'string', required: false, description: 'Source URL of the HTML content' },
            parserOptions: { type: 'object', required: false, description: 'Parser configuration options' }
          }
        },
        example: {
          html: '<html>...</html>',
          url: 'https://example.com/article',
          parserOptions: {}
        }
      }
    ],
    authentication: config.security.apiKeyRequired ? {
      type: 'API Key',
      header: 'X-API-Key',
      query: 'apiKey'
    } : 'None required',
    rateLimit: {
      windowMs: config.rateLimit.windowMs,
      max: config.rateLimit.max
    }
  });
});

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start server
const server = app.listen(config.server.port, () => {
  logger.info(`Server started on port ${config.server.port}`, {
    port: config.server.port,
    environment: config.server.env,
    pid: process.pid
  });
});

// Handle server errors
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    logger.error(`Port ${config.server.port} is already in use`);
  } else {
    logger.error('Server error', { error: error.message });
  }
  process.exit(1);
});

export default app;
