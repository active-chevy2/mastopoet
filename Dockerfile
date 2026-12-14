# BUILD APPLICATION STEP
FROM node:20-alpine AS build

WORKDIR /usr/src/app

COPY package.json package-lock.json* ./

RUN npm install --no-audit --no-fund

COPY . .

# Vite bakes VITE_* variables into the static bundle at build time
ARG VITE_COMMIT_HASH=unknown
ARG VITE_HIDE_DEVELOPER_KOFI_AD=false
ARG VITE_CORS_PROXY=https://corsproxy.io
ARG VITE_CORS_PROXY_KEY=31bc7921

ENV VITE_COMMIT_HASH=$VITE_COMMIT_HASH
ENV VITE_HIDE_DEVELOPER_KOFI_AD=$VITE_HIDE_DEVELOPER_KOFI_AD
ENV VITE_CORS_PROXY=$VITE_CORS_PROXY
ENV VITE_CORS_PROXY_KEY=$VITE_CORS_PROXY_KEY

RUN npm run build

# SERVE APPLICATION IN PRODUCTION
FROM nginx:stable-alpine AS nginx

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /usr/src/app/dist/ /usr/share/nginx/html/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
