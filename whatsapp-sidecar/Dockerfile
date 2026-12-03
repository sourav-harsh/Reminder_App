FROM node:20-alpine

WORKDIR /app

# git is required for some baileys dependencies
RUN apk add --no-cache git

COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund

COPY server.js ./

ENV NODE_ENV=production
ENV PORT=3000
ENV AUTH_DIR=/app/auth_info

EXPOSE 3000

CMD ["node", "server.js"]