# Build from repo root: docker build -f backend/Dockerfile .
FROM node:20-alpine AS builder

WORKDIR /app

COPY models/package*.json ./models/
COPY backend/package*.json ./backend/

RUN npm install --prefix models && npm ci --prefix backend

COPY models ./models
COPY backend ./backend

RUN npm run generate --prefix models && npm run build --prefix models
RUN npm run build --prefix backend

# Production stage
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/models ./models
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/package*.json ./backend/

WORKDIR /app/backend
RUN npm ci --omit=dev

EXPOSE 3000

CMD ["node", "dist/server.js"]
