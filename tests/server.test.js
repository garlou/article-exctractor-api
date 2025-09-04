import request from 'supertest';
import app from '../src/server.js';

describe('Article Extractor API', () => {
  describe('Health Endpoints', () => {
    test('GET /health should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
    });

    test('GET /health/ready should return readiness status', async () => {
      const response = await request(app)
        .get('/health/ready')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'READY');
      expect(response.body).toHaveProperty('timestamp');
    });

    test('GET /health/live should return liveness status', async () => {
      const response = await request(app)
        .get('/health/live')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ALIVE');
      expect(response.body).toHaveProperty('uptime');
    });
  });

  describe('API Documentation', () => {
    test('GET / should return API overview', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Article Extractor API');
      expect(response.body).toHaveProperty('endpoints');
    });

    test('GET /api/docs should return API documentation', async () => {
      const response = await request(app)
        .get('/api/docs')
        .expect(200);

      expect(response.body).toHaveProperty('title');
      expect(response.body).toHaveProperty('endpoints');
      expect(Array.isArray(response.body.endpoints)).toBe(true);
    });
  });

  describe('Error Handling', () => {
    test('GET /nonexistent should return 404', async () => {
      const response = await request(app)
        .get('/nonexistent')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Not found');
    });

    test('POST /api/extract without body should return 400', async () => {
      const response = await request(app)
        .post('/api/extract')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation failed');
    });

    test('GET /api/extract without url should return 400', async () => {
      const response = await request(app)
        .get('/api/extract')
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Missing URL parameter');
    });
  });

  describe('Rate Limiting', () => {
    test('Should handle rate limiting', async () => {
      // This test would need to be adjusted based on rate limit configuration
      const requests = Array(5).fill().map(() =>
        request(app).get('/health')
      );

      const responses = await Promise.all(requests);
      responses.forEach(response => {
        expect([200, 429]).toContain(response.status);
      });
    });
  });
});
