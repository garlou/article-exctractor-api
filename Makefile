# Makefile for Article Extractor API

.PHONY: help build run test clean dev docker-build docker-run docker-compose-up docker-compose-down

# Default target
help:
	@echo "Available targets:"
	@echo "  build          - Install dependencies"
	@echo "  run            - Start the application"
	@echo "  dev            - Start development server"
	@echo "  test           - Run tests"
	@echo "  lint           - Run linter"
	@echo "  clean          - Clean up files"
	@echo "  docker-build   - Build Docker image"
	@echo "  docker-run     - Run Docker container"
	@echo "  docker-compose-up   - Start with docker-compose"
	@echo "  docker-compose-down - Stop docker-compose"

# Install dependencies
build:
	npm install

# Start the application
run:
	npm start

# Start development server
dev:
	npm run dev

# Run tests
test:
	npm test

# Run linter
lint:
	npm run lint

# Fix linting issues
lint-fix:
	npm run lint:fix

# Clean up files
clean:
	rm -rf node_modules
	rm -rf logs
	rm -rf coverage
	rm -f *.log

# Docker commands
docker-build:
	docker build -t article-extractor-api .

docker-run:
	docker run -d \
		--name article-extractor-api \
		-p 3000:3000 \
		-e API_KEY_REQUIRED=false \
		article-extractor-api

docker-stop:
	docker stop article-extractor-api
	docker rm article-extractor-api

# Docker Compose commands
docker-compose-up:
	docker-compose up -d

docker-compose-down:
	docker-compose down

docker-compose-logs:
	docker-compose logs -f

# Kubernetes commands
k8s-apply:
	kubectl apply -f k8s/

k8s-delete:
	kubectl delete -f k8s/

# Development helpers
setup: build
	@echo "Setting up development environment..."
	@if [ ! -f .env ]; then cp env.example .env; echo "Created .env file from template"; fi
	@echo "Development environment ready!"

# Production helpers
prod-build: docker-build
	@echo "Production build complete"

prod-deploy: docker-compose-up
	@echo "Production deployment started"
