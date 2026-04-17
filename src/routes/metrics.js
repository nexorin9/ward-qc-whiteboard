/**
 * 质控指标路由
 * GET /api/metrics - 获取全科室或过滤后的指标列表
 * GET /api/metrics/:id/history - 获取单个指标历史数据
 */

const express = require('express');
const router = express.Router();

// 注意：dataStore 实例由 index.js 创建并注入
// 这里使用一个共享的引用
let dataStore = null;

/**
 * 设置数据存储实例（由 index.js 调用）
 */
function setDataStore(store) {
  dataStore = store;
}

module.exports = { router, setDataStore };

/**
 * GET /api/metrics
 * 查询质控指标列表，支持按科室和状态过滤
 */
router.get('/', (req, res) => {
  const { dept, status } = req.query;

  let results;
  if (dataStore) {
    results = dataStore.getMetrics();
  } else {
    return res.status(500).json({ error: '数据存储未初始化' });
  }

  // 按科室过滤
  if (dept) {
    results = results.filter(m => m.deptCode === dept);
  }

  // 按状态过滤
  if (status) {
    results = results.filter(m => m.status === status);
  }

  res.setHeader('Cache-Control', 'no-cache');
  res.json(results);
});

/**
 * GET /api/metrics/:id/history
 * 获取单个指标近30日历史数据
 */
router.get('/:id/history', (req, res) => {
  const { id } = req.params;

  if (!dataStore) {
    return res.status(500).json({ error: '数据存储未初始化' });
  }

  // 查找指标
  const metric = dataStore.getMetricById(id);
  if (!metric) {
    return res.status(404).json({ error: '指标不存在' });
  }

  // 生成30日历史数据
  const history = generateHistory(metric);

  res.setHeader('Cache-Control', 'no-cache');
  res.json({
    metricId: id,
    history
  });
});

/**
 * 生成30日模拟历史数据
 * @param {Object} metric 指标对象
 * @returns {Array} 历史数据数组
 */
function generateHistory(metric) {
  const history = [];
  const now = new Date();
  const baseValue = metric.currentValue;
  const target = metric.targetValue;

  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    // 随机波动 ±15%
    const fluctuation = (Math.random() - 0.5) * 0.3;
    let value = baseValue * (1 + fluctuation);

    // 越接近当前时间，越接近真实值
    const distanceFactor = i / 30;
    value = value * (1 - distanceFactor * 0.5) + baseValue * distanceFactor * 0.5;

    // 率类指标保持在合理范围
    if (metric.type === 'rate') {
      value = Math.max(0, Math.min(100, value));
    }

    history.push({
      date: date.toISOString().split('T')[0],
      value: Math.round(value * 10) / 10
    });
  }

  return history;
}

module.exports = { router, setDataStore };