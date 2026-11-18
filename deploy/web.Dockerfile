# Image "web": build frontend React, lalu disajikan oleh Caddy bersama reverse proxy ke API.

FROM node:24-alpine AS build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# VITE_API_BASE_URL sengaja kosong: frontend memanggil /api di domain yang sama, diteruskan Caddy ke Laravel.
RUN npm run build

FROM caddy:2-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
