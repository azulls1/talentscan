# ============================================
# Dockerfile - LinkedIn Scraping API (Express)
# Multi-stage build optimizado
# ============================================

# Stage 1: Dependencies (solo produccion)
FROM node:22-alpine AS deps
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Stage 2: Runner (imagen minima)
FROM node:22-alpine AS runner
WORKDIR /app

# Seguridad: usuario no-root
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 appuser

# Copiar solo lo necesario
COPY --from=deps /app/node_modules ./node_modules
COPY server/server.js ./server.js
COPY server/package.json ./package.json

# Cambiar a usuario no-root
USER appuser

# Puerto configurable via variable de entorno
EXPOSE 3000

# Variables de entorno por defecto
ENV NODE_ENV=production
ENV PORT=3000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Iniciar servidor
CMD ["node", "server.js"]
