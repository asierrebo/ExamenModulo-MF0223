# Etapa 1: Construcción (aunque sea estático, usamos node como pide el enunciado)
FROM node:20-alpine AS builder

WORKDIR /app
COPY . .

# Etapa 2: Servidor final ligero con Nginx
FROM nginx:alpine

# Copiamos los archivos estáticos
COPY --from=builder /app /usr/share/nginx/html

# Copiamos la configuración personalizada
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]