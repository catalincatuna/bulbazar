#!/bin/sh

# Stop and remove any running containers
docker compose down

# Pull latest versions of all images (Traefik, NGINX, MongoDB)
docker compose pull

# Remove unused Docker images
docker image prune -f

# Build the Docker image using cache to avoid re-installing ffmpeg unless necessary
docker compose build

# Start the containers in detached mode
docker compose up -d
