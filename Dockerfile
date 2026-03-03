FROM node:20-alpine
WORKDIR /app
COPY api/package*.json ./
RUN npm install
COPY api/ .
EXPOSE 3002
CMD ["npx", "tsx", "src/index.ts"]
