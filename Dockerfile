# AltoK - UNSCH · imagen de producción
# Construir:  docker build -t app .
# Ejecutar:   docker run -p 3000:3000 --env-file .env app

FROM node:22-bookworm-slim AS base
# Prisma necesita OpenSSL en tiempo de ejecución.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ── 1. Build ──
FROM base AS builder
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci
COPY . .
RUN npm run build

# ── 2. Herramientas de base de datos (crear tablas + datos de ejemplo) ──
FROM base AS tools
WORKDIR /tools
RUN npm init -y >/dev/null \
    && npm i --no-audit --no-fund prisma@6.19.3 tsx@4 \
    && npm cache clean --force

# ── 3. Imagen final ──
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=tools /tools/node_modules /tools/node_modules
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/prisma ./prisma

USER node
EXPOSE 3000

# Al arrancar: sincroniza las tablas, carga datos de ejemplo si la base está vacía y levanta la web.
# Pon SKIP_DB_SETUP=1 para arrancar directo.
# AUTH_URL: si no se define, usa la URL pública que Render inyecta (RENDER_EXTERNAL_URL).
CMD ["sh", "-c", "export AUTH_URL=\"${AUTH_URL:-$RENDER_EXTERNAL_URL}\"; [ -z \"$AUTH_URL\" ] && unset AUTH_URL; if [ \"$SKIP_DB_SETUP\" != \"1\" ]; then /tools/node_modules/.bin/prisma db push --schema prisma/schema.prisma --skip-generate && /tools/node_modules/.bin/tsx prisma/seed.ts; fi && exec node server.js"]
