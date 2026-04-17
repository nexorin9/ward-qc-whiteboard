# API 测试文档

本文档记录所有 API 端点的测试命令和预期结果。

## 健康检查

```bash
curl http://localhost:3000/health
```
**预期结果:** `{"status":"ok","timestamp":"...","lastRefresh":"..."}`

## 指标 API

### 获取所有指标
```bash
curl http://localhost:3000/api/metrics
```
**预期结果:** 返回包含 40 条指标的 JSON 数组（5 科室 × 8 指标）

### 按科室过滤
```bash
curl "http://localhost:3000/api/metrics?dept=ICU"
```
**预期结果:** 返回 ICU 的 8 条指标

### 按状态过滤
```bash
curl "http://localhost:3000/api/metrics?status=red"
```
**预期结果:** 返回所有红色状态指标

### 获取指标历史
```bash
curl http://localhost:3000/api/metrics/ICU_hand_hygiene/history
```
**预期结果:** `{"metricId":"ICU_hand_hygiene","history":[{"date":"2026-03-18","value":...},...]}`

## 科室 API

```bash
curl http://localhost:3000/api/wards
```
**预期结果:**
```json
[
  {"code":"ICU","name":"重症医学科"},
  {"code":"SURGERY","name":"普外科"},
  {"code":"INTERNAL","name":"心内科"},
  {"code":"PEDIATRICS","name":"儿科"},
  {"code":"ONCOLOGY","name":"肿瘤科"}
]
```

## 告警 API

### 获取所有告警
```bash
curl http://localhost:3000/api/alerts
```
**预期结果:** 返回告警列表数组

### 获取未确认告警
```bash
curl "http://localhost:3000/api/alerts?acknowledged=false"
```
**预期结果:** 只返回未确认的告警

### 确认告警
```bash
curl -X POST http://localhost:3000/api/alerts/alert_1/acknowledge
```
**预期结果:** `{"success":true,"message":"告警已确认"}`

---

## 测试结果

| 端点 | 方法 | 状态 |
|------|------|------|
| /health | GET | ✅ 200 |
| /api/metrics | GET | ✅ 返回数组 |
| /api/metrics?dept=ICU | GET | ✅ 返回 ICU 数据 |
| /api/metrics?status=red | GET | ✅ 返回红色状态指标 |
| /api/wards | GET | ✅ 返回科室列表 |
| /api/alerts | GET | ✅ 返回告警列表 |
| /api/metrics/:id/history | GET | ✅ 返回历史数据 |
