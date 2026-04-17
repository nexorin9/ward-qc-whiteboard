// ward-qc-whiteboard 入口文件
require('dotenv').config();

const PORT = process.env.PORT || 3000;
const REFRESH_INTERVAL = process.env.REFRESH_INTERVAL || 10000;
const ALERT_THRESHOLD = process.env.ALERT_THRESHOLD || 60000;

console.log(`[ward-qc-whiteboard] 服务启动中...`);
console.log(`[ward-qc-whiteboard] 端口: ${PORT}`);
console.log(`[ward-qc-whiteboard] 刷新间隔: ${REFRESH_INTERVAL}ms`);
console.log(`[ward-qc-whiteboard] 告警阈值: ${ALERT_THRESHOLD}ms`);

const app = require('./app');

app.listen(PORT, () => {
  console.log(`[ward-qc-whiteboard] 服务已启动: http://localhost:${PORT}`);
});
