# Article Extractor API

A production-ready Docker container exposing a REST API for extracting articles from URLs and HTML content using the [@extractus/article-extractor](https://github.com/extractus/article-extractor) library.

## Features

- 🚀 **Production Ready**: Rate limiting, error handling, logging, health checks
- 🔒 **Security**: Helmet.js, CORS, API key authentication (optional)
- 🐳 **Dockerized**: Multi-stage Docker build with security best practices
- 📊 **Monitoring**: Health checks, request logging, metrics
- 🔧 **Configurable**: Environment-based configuration
- 🌐 **Proxy Support**: HTTP/HTTPS proxy configuration
- 📝 **Documentation**: Auto-generated API documentation

## Quick Start

### Using Docker Compose (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd article-extractor-api
```

2. Copy environment configuration:
```bash
cp env.example .env
```

3. Edit `.env` file with your configuration:
```bash
# Required: Set your API key if you want authentication
API_KEY=your-secret-api-key
API_KEY_REQUIRED=true

# Optional: Configure proxy
PROXY_URL=http://proxy.example.com:8080
PROXY_USERNAME=username
PROXY_PASSWORD=password
```

4. Start the service:
```bash
docker-compose up -d
```

5. Test the API:
```bash
curl http://localhost:3000/health
```

### Using Docker

1. Build the image:
```bash
docker build -t article-extractor-api .
```

2. Run the container:
```bash
docker run -d \
  --name article-extractor-api \
  -p 3000:3000 \
  -e API_KEY=your-secret-api-key \
  -e API_KEY_REQUIRED=true \
  article-extractor-api
```

## API Endpoints

### Health Check
- `GET /health` - Basic health check
- `GET /health/ready` - Readiness check
- `GET /health/live` - Liveness check

### Article Extraction
- `POST /api/extract` - Extract article from URL
- `GET /api/extract?url=...` - Extract article from URL (simple method)
- `POST /api/extract-html` - Extract article from HTML content

### Documentation
- `GET /` - API overview
- `GET /api/docs` - Detailed API documentation

## API Usage Examples

### Extract Article from URL (POST)

```bash
curl -X POST http://localhost:3000/api/extract \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "url": "https://example.com/article",
    "parserOptions": {},
    "requestOptions": {}
  }'
```

### Extract Article from URL (GET)

```bash
curl "http://localhost:3000/api/extract?url=https://example.com/article" \
  -H "X-API-Key: your-api-key"
```

### Extract Article from HTML

```bash
curl -X POST http://localhost:3000/api/extract-html \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "html": "<html><body><article>Your article content here</article></body></html>",
    "url": "https://example.com/article",
    "parserOptions": {}
  }'
```

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `NODE_ENV` | production | Environment mode |
| `RATE_LIMIT_WINDOW_MS` | 900000 | Rate limit window (15 minutes) |
| `RATE_LIMIT_MAX_REQUESTS` | 100 | Max requests per window |
| `CORS_ORIGIN` | * | CORS allowed origins |
| `LOG_LEVEL` | info | Logging level |
| `LOG_FILE` | logs/app.log | Log file path |
| `REQUEST_TIMEOUT` | 30000 | Request timeout (ms) |
| `API_KEY_REQUIRED` | false | Require API key authentication |
| `API_KEY` | | API key for authentication |
| `PROXY_URL` | | HTTP/HTTPS proxy URL |
| `PROXY_USERNAME` | | Proxy username |
| `PROXY_PASSWORD` | | Proxy password |

### Security Configuration

For production deployment, consider:

1. **Enable API Key Authentication**:
   ```bash
   API_KEY_REQUIRED=true
   API_KEY=your-strong-secret-key
   ```

2. **Configure CORS**:
   ```bash
   CORS_ORIGIN=https://yourdomain.com,https://app.yourdomain.com
   ```

3. **Use HTTPS**: Configure nginx with SSL certificates

4. **Set up monitoring**: Use the health check endpoints with your monitoring system

## Production Deployment

### With Nginx (Recommended)

1. Enable nginx in docker-compose:
```bash
docker-compose --profile with-nginx up -d
```

2. Configure SSL certificates in the `ssl/` directory

3. Update nginx configuration for your domain

### Kubernetes

See the `k8s/` directory for Kubernetes deployment manifests.

### Docker Swarm

```bash
docker stack deploy -c docker-compose.yml article-extractor
```

## Monitoring

### Health Checks

The API provides several health check endpoints:

- `/health` - Basic health status
- `/health/ready` - Readiness for traffic
- `/health/live` - Liveness check

### Logging

Logs are written to:
- Console (development)
- `logs/app.log` (all logs)
- `logs/error.log` (errors only)

Log levels: `error`, `warn`, `info`, `debug`

### Metrics

The API exposes basic metrics through the health endpoints:
- Uptime
- Memory usage
- Request counts (via rate limiting)

## Development

### Local Development

1. Install dependencies:
```bash
npm install
```

2. Copy environment file:
```bash
cp env.example .env
```

3. Start development server:
```bash
npm run dev
```

### Testing

```bash
npm test
```

### Linting

```bash
npm run lint
npm run lint:fix
```

## Troubleshooting

### Common Issues

1. **Port already in use**:
   ```bash
   # Change port in .env or docker-compose.yml
   PORT=3001
   ```

2. **API key authentication**:
   ```bash
   # Check if API_KEY_REQUIRED is set to true
   # Ensure X-API-Key header is included in requests
   ```

3. **Proxy issues**:
   ```bash
   # Verify proxy configuration
   # Check proxy credentials
   ```

4. **Rate limiting**:
   ```bash
   # Adjust RATE_LIMIT_MAX_REQUESTS
   # Check rate limit headers in response
   ```

### Logs

View container logs:
```bash
docker-compose logs -f article-extractor-api
```

View specific log files:
```bash
docker exec article-extractor-api tail -f logs/app.log
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:
- Create an issue in the repository
- Check the logs for error details
- Review the API documentation at `/api/docs`
