/**
 * 告警路由
 * GET /api/alerts - 获取告警列表
 * POST /api/alerts/:id/acknowledge - 确认告警
 */

const express = require('express');
const router = express.Router();

// dataStore 实例由 index.js 创建并注入
let dataStore = null;

/**
 * 设置数据存储实例（由 index.js 调用）
 */
function setDataStore(store) {
  dataStore = store;
}

module.exports = { router, setDataStore };

/**
 * GET /api/alerts
 * 返回告警列表，支持按确认状态过滤
 * Query params:
 *   - acknowledged: 'true'/'false' 过滤已确认/未确认告警
 */
router.get('/', (req, res) => {
  if (!dataStore) {
    return res.status(500).json({ error: '数据存储未初始化' });
  }

  const { acknowledged } = req.query;
  let results;

  if (acknowledged === 'true') {
    results = dataStore.getAlerts(true); // 已确认
  } else if (acknowledged === 'false') {
    results = dataStore.getAlerts(false); // 未确认
  } else {
    results = dataStore.getAlerts(); // 全部
  }

  res.setHeader('Cache-Control', 'no-cache');
  res.json(results);
});

/**
 * POST /api/alerts/:id/acknowledge
 * 确认告警
 */
router.post('/:id/acknowledge', (req, res) => {
  if (!dataStore) {
    return res.status(500).json({ error: '数据存储未初始化' });
  }

  const { id } = req.params;
  const success = dataStore.acknowledgeAlert(id);

  if (success) {
    res.json({ success: true, message: '告警已确认', alertId: id });
  } else {
    res.status(404).json({ error: '告警不存在', alertId: id });
  }
});
