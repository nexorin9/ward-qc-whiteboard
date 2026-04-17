# 系统架构说明

## 整体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                      病区质控战情室                               │
│                  Ward QC Whiteboard System                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         前端 (Browser)                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │  Header  │  │  Metrics  │  │  Footer  │  │  Alert   │        │
│  │          │  │   Grid    │  │          │  │  Modal   │        │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
│       │              │              │              │             │
│       └──────────────┴──────────────┴──────────────┘             │
│                          │                                       │
│                    ┌─────┴─────┐                                 │
│                    │  api.js   │  (数据获取层)                    │
│                    └─────┬─────┘                                 │
└──────────────────────────┼──────────────────────────────────────┘
                           │ HTTP REST API
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                    后端 (Node.js + Express)                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                     Express Server                         │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │   │
│  │  │  /health │  │ /metrics │  │  /wards   │  │ /alerts  │  │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                    ┌─────────┴─────────┐                        │
│                    │    MetricsStore    │  (内存数据存储)         │
│                    │  - auto-refresh    │                        │
│                    │  - alert trigger    │                        │
│                    └─────────┬─────────┘                        │
│                              │                                   │
│                    ┌─────────┴─────────┐                        │
│                    │    mockData.js    │  (模拟数据生成器)        │
│                    └───────────────────┘                        │
└──────────────────────────────────────────────────────────────────┘
```

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | HTML5 + CSS3 + JavaScript | 纯原生实现，无框架依赖 |
| 前端图表 | Canvas 2D | 迷你趋势图绘制 |
| 后端 | Node.js | JavaScript 运行时 |
| 后端框架 | Express.js | 轻量级 Web 框架 |
| 数据存储 | 内存 (MetricsStore) | 轮询刷新，无需数据库 |

## 目录结构

```
ward-qc-whiteboard/
├── src/
│   ├── index.js           # 入口文件，dotenv 配置
│   ├── app.js             # Express 应用创建
│   ├── data/
│   │   ├── metrics.js     # 指标类型定义、状态计算
│   │   ├── mockData.js    # 模拟数据生成器
│   │   └── dataStore.js   # MetricsStore 数据存储类
│   ├── routes/
│   │   ├── metrics.js     # /api/metrics 路由
│   │   ├── wards.js        # /api/wards 路由
│   │   └── alerts.js       # /api/alerts 路由
│   └── utils/
│       └── threshold.js    # 阈值计算工具
├── public/
│   ├── index.html          # 主页面
│   ├── css/
│   │   └── main.css         # 样式表
│   └── js/
│       ├── api.js           # API 请求模块
│       └── main.js          # 主应用逻辑
├── data/
│   └── sample_metrics.json  # 示例数据文件
├── docs/
│   ├── screenshots/         # 截图
│   └── ARCHITECTURE.md      # 本文档
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── package.json
```

## 数据流向

### 1. 页面加载
```
Browser → GET / → index.html → 加载 CSS/JS
Browser → GET /api/metrics → MetricsStore → 返回指标数据
Browser → GET /api/wards → 返回科室列表
```

### 2. 数据刷新（每10秒）
```
setInterval → fetchMetrics() → GET /api/metrics → 更新卡片
```

### 3. 告警流程
```
MetricsStore (每60s) → 检查红色状态指标 → 生成告警
Browser → GET /api/alerts → 显示告警弹窗
User → POST /api/alerts/:id/acknowledge → 确认告警
```

## 状态判定规则

### 率类指标 (rate)
- 绿色 (达标): `currentValue <= targetValue * 0.9`
- 黄色 (预警): `currentValue <= targetValue`
- 红色 (超标): `currentValue > targetValue`

### 次数类指标 (count)
- 绿色 (达标): `currentValue <= targetValue`
- 黄色 (预警): `currentValue <= targetValue * 1.2`
- 红色 (超标): `currentValue > targetValue * 1.2`

### 天数类指标 (days)
- 绿色 (达标): `currentValue <= targetValue`
- 黄色 (预警): `currentValue <= targetValue * 1.1`
- 红色 (超标): `currentValue > targetValue * 1.1`

## API 端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/health` | GET | 健康检查 |
| `/api/metrics` | GET | 获取所有指标 |
| `/api/metrics?dept=XXX` | GET | 按科室过滤 |
| `/api/metrics?status=red` | GET | 按状态过滤 |
| `/api/metrics/:id/history` | GET | 获取指标历史 |
| `/api/wards` | GET | 获取科室列表 |
| `/api/alerts` | GET | 获取告警列表 |
| `/api/alerts?acknowledged=false` | GET | 未确认告警 |
| `/api/alerts/:id/acknowledge` | POST | 确认告警 |

## 部署模式

### 模式1: 直接运行
```bash
npm install
npm start
```

### 模式2: Docker
```bash
docker build -t ward-qc-whiteboard .
docker run -p 3000:3000 ward-qc-whiteboard
```

### 模式3: docker-compose
```bash
docker-compose up -d
```

## 适用场景

- 护士站 LCD 屏幕（1920x1080）
- 树莓派 + HDMI 显示屏
- 会议室大屏（支持 TV Mode 大字化）
- 质控科办公室监控
