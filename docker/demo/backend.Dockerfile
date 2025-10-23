# Optimized Dockerfile for production deployment
# This assumes the build is done locally and only the built files are copied

FROM node:18-alpine

# Install system dependencies
RUN apk add --no-cache \
    ffmpeg \
    python3 \
    make \
    g++ \
    cairo-dev \
    jpeg-dev \
    pango-dev \
    musl-dev \
    giflib-dev \
    pixman-dev \
    pangomm-dev \
    libjpeg-turbo-dev \
    freetype-dev

# Set working directory
WORKDIR /app

# Copy package files
COPY ./backend/package*.json ./

# Install only production dependencies
RUN npm install --omit=dev && npm cache clean --force

# Copy built application (dist folder)
COPY ./backend/dist/ ./dist/
COPY ./backend/resources/ .

# Copy necessary static files
#COPY google-credentials.json ./
#COPY i18n.js ./
#COPY i18n.d.ts ./

# Copy email templates
#COPY templates/ ./templates/

COPY ./backend/libs ./node_modules/@bulbazar/libs

# Copy audio assets
#COPY assets/ ./assets/

# Run as root for simplicity (no chown needed)

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the application
#CMD ["node", "dist/index.js"]
#WORKDIR /app/dist
CMD ["node","dist/index.js"]
