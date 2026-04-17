// Express 应用主文件
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const MetricsStore = require('./data/dataStore');
const { router: metricsRouter, setDataStore } = require('./routes/metrics');
const wardsRouter = require('./routes/wards');
const { router: alertsRouter, setDataStore: setAlertsDataStore } = require('./routes/alerts');

// 创建数据存储实例
const dataStore = new MetricsStore({
  refreshInterval: parseInt(process.env.REFRESH_INTERVAL) || 10000,
  alertInterval: parseInt(process.env.ALERT_THRESHOLD) || 60000
});

// 注入 dataStore 到路由
setDataStore(dataStore);
setAlertsDataStore(dataStore);

// 启动自动刷新
dataStore.startAutoRefresh();

// 中间件
app.use(cors());
app.use(express.json());

// API 路由（放在静态文件之前，确保 /api/* 优先被处理）
app.use('/api/metrics', metricsRouter);
app.use('/api/wards', wardsRouter);
app.use('/api/alerts', alertsRouter);

// 静态文件服务 - 指向 public/ 目录
app.use(express.static(path.join(__dirname, '../public')));

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    lastRefresh: dataStore.getLastRefreshTime()
  });
});

module.exports = app;