FROM node:22-alpine AS build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ .
COPY admin-web/ ./admin-web/
RUN npm test && node --test admin-web/app.test.cjs && npm run build

FROM nginx:stable-alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
COPY admin-web/index.html admin-web/app.js admin-web/style.css /usr/share/nginx/html/admin/
EXPOSE 80
