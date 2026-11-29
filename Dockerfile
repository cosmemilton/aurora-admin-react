FROM node:24-bookworm-slim AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN AURORA_BASE_PATH=/aurora-admin-react/ npm run build && mkdir -p /out && cp -a dist/. /out/ && test -s /out/index.html

FROM nginxinc/nginx-unprivileged:alpine
COPY deploy/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /out/ /usr/share/nginx/html/aurora-admin-react/
USER 101:101
EXPOSE 8080
ENTRYPOINT []
CMD ["nginx", "-g", "daemon off;"]
