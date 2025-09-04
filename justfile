build:
  docker-compose build --no-cache

start:
  docker compose up --force-recreate -d && docker attach $(docker-compose ps -q article-extractor-api)

stop:
  docker compose down

# bash:
#   docker exec -it qiosq-np4k-article-extractor-api-1 bash

# Deploy
setup:
  kamal setup -d hel

setup-hel:
  kamal setup -d hel

deploy:
  kamal deploy -d hel

deploy-hel:
  kamal deploy -d hel

ssh:
  kamal app exec -i bash -d hel

logs:
  kamal app logs -f
