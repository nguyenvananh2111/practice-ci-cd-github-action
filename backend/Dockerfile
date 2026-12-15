# Image nhỏ gọn dựa trên Alpine Linux
FROM node:24-alpine

WORKDIR /app

# Copy package*.json trước để tận dụng cache của Docker:
# nếu dependencies không đổi thì bước npm ci sẽ không phải chạy lại
COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

# Nhận version (commit SHA) từ workflow qua --build-arg
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION
ENV NODE_ENV=production
EXPOSE 3000

# Không chạy bằng root cho an toàn
USER node

CMD ["node", "src/server.js"]
