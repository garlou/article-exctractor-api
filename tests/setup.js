// Test setup file
import { createLogger } from 'winston';

// Mock logger for tests
jest.mock('../src/utils/logger.js', () => ({
  default: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn()
  }
}));

// Set test environment
process.env.NODE_ENV = 'test';
process.env.PORT = '0'; // Use random port for tests
process.env.API_KEY_REQUIRED = 'false';
process.env.RATE_LIMIT_MAX_REQUESTS = '1000'; // Higher limit for tests
