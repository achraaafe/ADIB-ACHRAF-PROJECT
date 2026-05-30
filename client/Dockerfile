# EDUNET Enterprise Frontend Dockerfile
# Multi-stage build for production optimization

# Stage 1: Dependencies
FROM node:18-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci && \
    npm cache clean --force

# Stage 2: Builder
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 3: Production Image with Nginx
FROM nginx:alpine AS production
WORKDIR /usr/share/nginx/html

# Copy built assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Create non-root user
RUN addgroup -g 1001 -S edunet && \
    adduser -S edunet -u 1001 && \
    chown -R edunet:edunet /usr/share/nginx/html && \
    chown -R edunet:edunet /var/cache/nginx && \
    chown -R edunet:edunet /var/log/nginx && \
    chown -R edunet:edunet /etc/nginx/conf.d && \
    touch /var/run/nginx.pid && \
    chown -R edunet:edunet /var/run/nginx.pid

USER edunet

EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
