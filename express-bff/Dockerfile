# Fase 1: Build (Compilación de TypeScript)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
# Cambiamos ci por install
RUN npm install
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Fase 2: Producción (Imagen ligera)
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
# Cambiamos ci por install
RUN npm install --omit=dev
COPY --from=builder /app/dist ./dist

EXPOSE 4000

CMD ["node", "dist/server.js"]