#!/bin/bash

# Server Setup Script for Bulbazar
# Run this script on your fresh cloud server to install Docker and dependencies
# Usage: wget https://your-repo/server-setup.sh && bash server-setup.sh

set -e

echo "Setting up server for Bulbazar deployment..."
echo "================================================"

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo "This script requires sudo privileges"
    SUDO="sudo"
else
    SUDO=""
fi

# Update system
echo "Updating system packages..."
$SUDO apt-get update
$SUDO apt-get upgrade -y

# Install prerequisites
echo "Installing prerequisites..."
$SUDO apt-get install -y \
    curl \
    git \
    wget \
    htop \
    net-tools \
    ca-certificates \
    gnupg \
    lsb-release

# Install Docker
echo "Installing Docker..."
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    $SUDO sh get-docker.sh
    rm get-docker.sh
    echo "Docker installed successfully"
else
    echo "Docker is already installed"
fi

# Install Docker Compose plugin
echo "Installing Docker Compose..."
$SUDO apt-get install -y docker-compose-plugin

# Add current user to docker group
if [ "$EUID" -ne 0 ]; then
    echo "Adding $USER to docker group..."
    $SUDO usermod -aG docker $USER
    echo "You need to log out and log back in for group changes to take effect"
fi

# Start and enable Docker
echo "Starting Docker service..."
$SUDO systemctl start docker
$SUDO systemctl enable docker

# Configure firewall
echo "Configuring firewall..."
if command -v ufw &> /dev/null; then
    $SUDO ufw --force enable
    $SUDO ufw allow 22/tcp    # SSH
    $SUDO ufw allow 80/tcp    # HTTP
    $SUDO ufw allow 443/tcp   # HTTPS
    $SUDO ufw status
    echo "Firewall configured"
else
    echo "UFW not found, skipping firewall setup"
fi

# Test Docker installation
echo " Testing Docker installation..."
docker --version
docker compose version

# Display summary
echo ""
echo "================================================"
echo "Server setup completed successfully!"
echo "================================================"
echo ""
echo "Application directory: $APP_DIR"
echo ""
echo "Next steps:"
echo "  1. Edit .env.example and save as .env"
echo "  2. Transfer your application files to: $APP_DIR"
echo "  3. Run: cd $APP_DIR && ./rollout-prod.sh"
echo ""
echo "IMPORTANT: If you're not root, log out and log back in for Docker permissions"
echo ""
echo "Useful commands:"
echo "  - Check Docker status: systemctl status docker"
echo "  - View firewall: sudo ufw status"
echo "  - Monitor resources: htop"
echo ""

