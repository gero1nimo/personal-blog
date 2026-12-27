FROM node:24-alpine AS build

WORKDIR /frontend

COPY package-lock.json .
COPY package.json . 

RUN npm ci

COPY . .
ENV VITE_API_URL=/api/v1


RUN npm run build



FROM nginx:1.30-alpine

COPY --from=build /frontend/dist/ /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf
