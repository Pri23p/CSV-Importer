# Stage 1: Install production dependencies
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
# Install production modules + tsx & typescript for TS execution
RUN npm ci --only=production && npm install -g tsx typescript

# Stage 2: Production runtime image
FROM node:22-alpine
WORKDIR /app
COPY --from=builder /usr/local/lib/node_modules /usr/local/lib/node_modules
COPY --from=builder /usr/local/bin /usr/local/bin
COPY --from=builder /app/node_modules ./node_modules
COPY . .

EXPOSE 5000
ENV NODE_ENV=production
CMD ["tsx", "server.ts"]
