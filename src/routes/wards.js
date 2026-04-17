/**
 * 科室路由
 * GET /api/wards - 获取科室列表
 */

const express = require('express');
const router = express.Router();
const { getWards } = require('../data/mockData');

/**
 * GET /api/wards
 * 返回科室列表（含编号和名称）
 */
router.get('/', (req, res) => {
  const wards = getWards();

  res.setHeader('Cache-Control', 'no-cache');
  res.json(wards);
});

module.exports = router;