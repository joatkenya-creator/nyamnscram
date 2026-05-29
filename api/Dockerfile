# Build context is the repo root (see docker-compose.yml).
FROM node:20-alpine

WORKDIR /app

# Install deps first for better layer caching
COPY api/package*.json ./
RUN npm install --omit=dev

# App source
COPY api/ ./

# Static site, copied next to the app and served by Express
COPY web/ ./web/

# Persistent dir for uploaded images (also mounted as a volume in compose)
RUN mkdir -p /app/uploads

ENV PORT=3000
EXPOSE 3000
CMD ["node", "src/server.js"]
