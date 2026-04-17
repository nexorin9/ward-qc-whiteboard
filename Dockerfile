# Ward QC Whiteboard - Dockerfile
# 使用 node:18-alpine 基础镜像，体积小、安全
FROM node:18-alpine

# 维护者信息
LABEL maintainer="ward-qc-team"

# 设置工作目录
WORKDIR /app

# 复制 package 文件
COPY package*.json ./

# 安装依赖（使用 npm ci 保证构建可重现）
RUN npm ci --only=production

# 复制应用源码
COPY src/ ./src/
COPY public/ ./public/
COPY .env.example .env

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# 启动命令
CMD ["node", "src/index.js"]