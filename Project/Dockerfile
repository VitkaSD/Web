FROM node:24-alpine
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci
COPY server ./
COPY public ../public
CMD ["node", "server.js"]
