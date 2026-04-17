# 病区质控指标实时白板展示系统
# Ward Quality Control Indicator Real-time Whiteboard Display System

病区质控指标实时白板展示系统——用LCD屏幕/树莓派实时展示病区质量控制指标（手卫生依从率、压疮发生率、跌倒次数、导管相关感染率等），红黄绿三色标识达标状态，把「台账」变成护士站可见的战情室，供质控科和护士长实时监控整改。

Real-time LCD/raspberry-pi powered whiteboard displaying ward quality control indicators (hand hygiene compliance, pressure ulcer rate, fall incidents, catheter-related infection rates, etc.) with red/yellow/green status indicators, transforming "records" into visible mission control for quality control departments and head nurses.

## 功能特性 | Features

- **红黄绿三色实时状态**：手卫生依从率、压疮发生率、跌倒次数、导管相关感染率等核心指标
- **趋势箭头显示**：上升↓/下降↑/平稳→，一目了然趋势变化
- **30日迷你趋势图**：每个指标卡片内置折线图，展示近期走势
- **实时告警弹窗**：指标超标时自动弹出，提醒及时处理
- **科室下拉切换**：支持按科室筛选查看，全院汇总一键切换
- **TV/白板大字模式**：1920x1080分辨率优化，3-5米外清晰可见
- **全屏模式支持**：F键或按钮全屏，TV/白板场景专用
- **10秒自动刷新**：数据每10秒自动更新，无需人工干预

## 系统架构

```
前端 (public/)          Node.js 后端 (src/)
┌──────────────┐        ┌─────────────────┐
│ HTML/CSS/JS  │ ←───→  │ Express API     │
│ 指标卡片渲染  │  JSON  │ /api/metrics    │
│ 迷你趋势图   │        │ /api/wards      │
│ 告警弹窗     │        │ /api/alerts     │
└──────────────┘        └─────────────────┘
```

## 技术栈

- **后端**：Node.js + Express
- **前端**：原生 HTML/CSS/JavaScript（无框架依赖）
- **数据**：内存数据存储 + 模拟数据生成

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
# 或
npm start
```

访问 http://localhost:3000

### 配置环境变量

复制 `.env.example` 为 `.env` 并修改：

```
PORT=3000
REFRESH_INTERVAL=10000
ALERT_THRESHOLD=60000
```

## 部署

### 树莓派部署

```bash
# 在树莓派上克隆项目
git clone <repo-url>
cd ward-qc-whiteboard
npm install --production
npm start
```

### Docker 部署（推荐）

```bash
# 一键启动（使用 .env 配置）
docker-compose up -d

# 查看运行状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

**docker-compose 环境变量**：复制 `.env.example` 为 `.env`，或直接设置：
- `PORT=3000` 服务端口
- `REFRESH_INTERVAL=10000` 数据刷新间隔（毫秒）
- `ALERT_INTERVAL=60000` 告警触发间隔（毫秒）

### Docker 单独构建

```bash
docker build -t ward-qc-whiteboard .
docker run -p 3000:3000 ward-qc-whiteboard
```

### 生产环境部署（直接运行）

适用于服务器直接部署（虚拟机、物理机），推荐使用 PM2 管理进程：

```bash
# 安装 PM2
npm install -g pm2

# 复制生产环境配置
cp .env.production .env

# 启动服务（生产模式）
pm2 start src/index.js --name ward-qc-whiteboard

# 设置开机自启
pm2 save
pm2 startup

# 常用命令
pm2 restart ward-qc-whiteboard   # 重启
pm2 logs ward-qc-whiteboard       # 查看日志
pm2 stop ward-qc-whiteboard       # 停止
```

**生产环境注意事项**：
- 建议使用 `.env.production` 作为模板，复制为 `.env` 后根据实际情况修改
- `REFRESH_INTERVAL` 生产环境建议设置为 `30000`（30秒），减少不必要的刷新
- 如需反向代理，Nginx 配置示例：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## API 文档

| 端点 | 方法 | 说明 |
|------|------|------|
| `/health` | GET | 健康检查 |
| `/api/metrics` | GET | 获取所有指标，支持 `?dept=XXX` `?status=red` 过滤 |
| `/api/metrics/:id/history` | GET | 获取单个指标30日历史 |
| `/api/wards` | GET | 获取科室列表 |
| `/api/alerts` | GET | 获取告警列表 |
| `/api/alerts/:id/acknowledge` | POST | 确认告警 |

## 目录结构

```
ward-qc-whiteboard/
├── src/
│   ├── index.js           # Express 入口
│   ├── data/              # 数据模型与模拟数据
│   ├── routes/            # API 路由
│   └── utils/             # 工具函数
├── public/
│   ├── index.html         # 主页面
│   ├── css/main.css       # 样式
│   └── js/
│       ├── api.js         # 数据获取
│       └── main.js        # 主逻辑
├── docs/                  # 文档与截图
├── data/                  # 示例数据
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## License

MIT

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
