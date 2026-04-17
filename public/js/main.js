// Main application - will be fully implemented in Tasks 17-24
document.addEventListener('DOMContentLoaded', async function() {
    // Initialize the application
    initApp();

    // Load initial data
    await loadInitialData();

    // Start auto-refresh
    initAutoRefresh();

    // Initialize clock
    initClock();
});

// ============================================
// Fullscreen Functions (Task 22)
// ============================================

let isFullscreen = false;

/**
 * 切换全屏模式
 */
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        // Enter fullscreen
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
            elem.requestFullscreen();
        } else if (elem.webkitRequestFullscreen) {
            elem.webkitRequestFullscreen();
        } else if (elem.msRequestFullscreen) {
            elem.msRequestFullscreen();
        }
        isFullscreen = true;
        updateFullscreenUI(true);
    } else {
        // Exit fullscreen
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
        isFullscreen = false;
        updateFullscreenUI(false);
    }
}

/**
 * 更新全屏模式 UI 状态
 * @param {boolean} fullscreen - 是否在全屏模式
 */
function updateFullscreenUI(fullscreen) {
    const deptSelect = document.getElementById('dept-select');
    const fullscreenBtn = document.getElementById('fullscreen-btn');

    if (deptSelect) {
        deptSelect.style.display = fullscreen ? 'none' : 'block';
    }

    if (fullscreenBtn) {
        fullscreenBtn.title = fullscreen ? '退出全屏 (F)' : '全屏模式 (F)';
    }
}

// Listen for fullscreen change events
document.addEventListener('fullscreenchange', function() {
    const fullscreen = !!document.fullscreenElement;
    isFullscreen = fullscreen;
    updateFullscreenUI(fullscreen);
});

document.addEventListener('webkitfullscreenchange', function() {
    const fullscreen = !!document.webkitFullscreenElement;
    isFullscreen = fullscreen;
    updateFullscreenUI(fullscreen);
});

// Keyboard shortcut for fullscreen (F key)
document.addEventListener('keydown', function(e) {
    // Only trigger if not typing in an input/select
    if (e.key === 'f' || e.key === 'F') {
        if (document.activeElement.tagName !== 'INPUT' &&
            document.activeElement.tagName !== 'SELECT' &&
            document.activeElement.tagName !== 'TEXTAREA') {
            toggleFullscreen();
        }
    }
});

// Initialize fullscreen button handler
document.addEventListener('DOMContentLoaded', function() {
    const fullscreenBtn = document.getElementById('fullscreen-btn');
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', toggleFullscreen);
    }

    // Also setup TV mode button (for future Task 23)
    const tvModeBtn = document.getElementById('tv-mode-btn');
    if (tvModeBtn) {
        tvModeBtn.addEventListener('click', function() {
            document.body.classList.toggle('tv-mode');
        });
    }
});

// Placeholder functions - implemented in later tasks
function initApp() {
    console.log('Ward QC Whiteboard initialized');
    // Initialize department select dropdown (Task 21)
    loadWards();
    // Setup department change handler
    setupDeptSelect();
}

// Load wards and populate the department select dropdown
async function loadWards() {
    try {
        const wards = await fetchWards();
        const select = document.getElementById('dept-select');
        if (!select || !wards || !wards.length) {
            console.warn('No wards data or select element not found');
            return;
        }

        // Keep the "全院汇总" option (value="")
        // Add department options
        wards.forEach(ward => {
            const option = document.createElement('option');
            option.value = ward.deptCode;
            option.textContent = ward.deptName;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load wards:', error);
    }
}

// Setup department select change handler
function setupDeptSelect() {
    const select = document.getElementById('dept-select');
    if (select) {
        select.addEventListener('change', function() {
            const dept = this.value;
            onDeptChange(dept);
        });
    }
}

// Handle department change - fetch and render metrics for selected department
async function onDeptChange(dept) {
    showLoading(true);
    try {
        const metrics = await fetchMetrics(dept);
        renderMetrics(metrics);
        updateLastRefreshTime();
    } catch (error) {
        console.error('Failed to load metrics for department:', dept, error);
        showNoDataFallback();
    }
    showLoading(false);
}

async function loadInitialData() {
    try {
        const metrics = await fetchMetrics();
        renderMetrics(metrics);
        updateLastRefreshTime();
        // Check for alerts after loading metrics (Task 19)
        checkAndShowAlerts();
    } catch (error) {
        console.error('Failed to load initial data:', error);
        showNoDataFallback();
    }
}

function initAutoRefresh() {
    setInterval(async () => {
        showLoading(true);
        try {
            const dept = document.getElementById('dept-select')?.value || '';
            const metrics = await fetchMetrics(dept);
            renderMetrics(metrics);
            updateLastRefreshTime();
        } catch (error) {
            console.error('Auto-refresh failed:', error);
        }
        showLoading(false);
    }, 10000);
}

function initClock() {
    updateClock();
    setInterval(updateClock, 1000);
}

function updateClock() {
    const clock = document.getElementById('clock');
    if (clock) {
        const now = new Date();
        clock.textContent = now.toLocaleTimeString('zh-CN', { hour12: false });
    }
}

function updateLastRefreshTime() {
    const lastRefresh = document.getElementById('last-refresh-time');
    if (lastRefresh) {
        lastRefresh.textContent = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    }
}

function showLoading(show) {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.style.display = show ? 'flex' : 'none';
    }
}

function showNoDataFallback() {
    const fallback = document.getElementById('no-data-fallback');
    if (fallback) {
        fallback.style.display = 'flex';
    }
}

// Setup retry button handler
document.addEventListener('DOMContentLoaded', function() {
    const retryBtn = document.getElementById('btn-retry');
    if (retryBtn) {
        retryBtn.addEventListener('click', async function() {
            // Hide fallback
            const fallback = document.getElementById('no-data-fallback');
            if (fallback) {
                fallback.style.display = 'none';
            }
            // Show loading
            showLoading(true);
            // Reload data
            try {
                const dept = document.getElementById('dept-select')?.value || '';
                const metrics = await fetchMetrics(dept);
                renderMetrics(metrics);
                updateLastRefreshTime();
                checkAndShowAlerts();
            } catch (error) {
                console.error('Retry failed:', error);
                showNoDataFallback();
            }
            showLoading(false);
        });
    }
});

/**
 * 渲染指标卡片网格
 * @param {Array} metrics - 指标数据数组
 */
function renderMetrics(metrics) {
    const grid = document.getElementById('metrics-grid');
    if (!grid || !metrics || !metrics.length) {
        console.warn('No metrics data to render');
        return;
    }

    grid.innerHTML = '';

    metrics.forEach(metric => {
        const card = createMetricCard(metric);
        grid.appendChild(card);
    });

    // 渲染完成后获取告警状态，为需要告警的卡片添加角标
    loadAlertBadges();

    // 渲染完成后绘制迷你趋势图（Task 20）
    setTimeout(() => drawAllMiniCharts(metrics), 100);
}

/**
 * 创建单个指标卡片 DOM 元素
 * @param {Object} metric - 指标数据
 * @returns {HTMLElement} 卡片元素
 */
function createMetricCard(metric) {
    const card = document.createElement('div');
    card.className = `metric-card status-${metric.status}`;
    card.dataset.metricId = metric.id;
    card.dataset.deptName = metric.deptName;
    card.dataset.metricName = metric.name;

    // 趋势箭头和颜色
    let trendArrow = '';
    let trendClass = 'trend-stable';
    if (metric.trend === 'up') {
        trendArrow = '↑';
        trendClass = 'trend-up';
    } else if (metric.trend === 'down') {
        trendArrow = '↓';
        trendClass = 'trend-down';
    } else {
        trendArrow = '→';
        trendClass = 'trend-stable';
    }

    // 变化百分比显示
    const changeText = metric.changePercent > 0 ? `+${metric.changePercent}%` : `${metric.changePercent}%`;

    card.innerHTML = `
        <div class="metric-name">${metric.name}</div>
        <div class="metric-value-row">
            <span class="metric-current-value">${metric.currentValue}</span>
            <span class="metric-unit">${metric.unit}</span>
        </div>
        <div class="metric-target-row">
            <span class="metric-target">目标: <span class="metric-target-value">${metric.targetValue}</span></span>
        </div>
        <div class="metric-trend">
            <span class="trend-arrow ${trendClass}">${trendArrow}</span>
            <span class="change-percent">${changeText}</span>
        </div>
        <div class="metric-chart-area">
            <canvas class="metric-chart-canvas" id="chart-${metric.id}"></canvas>
        </div>
    `;

    return card;
}

/**
 * 加载告警角标 - 为状态为红的指标卡片添加告警角标
 */
async function loadAlertBadges() {
    try {
        const alerts = await fetchAlerts(false);
        renderAlertBadges(alerts);
    } catch (error) {
        console.error('Failed to load alert badges:', error);
    }
}

/**
 * 渲染告警角标
 * @param {Array} alerts - 告警列表
 */
function renderAlertBadges(alerts) {
    // 清除所有现有角标
    document.querySelectorAll('.alert-badge').forEach(badge => badge.remove());

    alerts.forEach(alert => {
        // 通过指标名称匹配卡片（告警使用 metric 字段存指标名称）
        const card = document.querySelector(`.metric-card[data-metric-name="${alert.metric}"]`);
        if (card && !card.querySelector('.alert-badge')) {
            const badge = document.createElement('div');
            badge.className = 'alert-badge';
            badge.title = `${alert.metric}: ${alert.value} (目标: ${alert.target})`;
            card.appendChild(badge);
        }
    });
}

// ============================================
// Mini Chart Functions (Task 20)
// ============================================

/**
 * 绘制迷你趋势图
 * @param {string} canvasId - Canvas 元素 ID
 * @param {Array} historyData - 历史数据数组 [{ date, value }]
 * @param {string} status - 状态 (green/yellow/red)
 */
async function drawMiniChart(canvasId, historyData, status) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
        console.warn(`Canvas not found: ${canvasId}`);
        return;
    }

    // 如果没有历史数据，生成模拟数据
    if (!historyData || historyData.length === 0) {
        historyData = generateMockHistory();
    }

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    // 设置 canvas 实际尺寸
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // 清除画布
    ctx.clearRect(0, 0, width, height);

    // 根据状态选择颜色
    const colors = {
        'green': { line: '#00c853', grid: 'rgba(0, 200, 83, 0.2)' },
        'yellow': { line: '#ffc107', grid: 'rgba(255, 193, 7, 0.2)' },
        'red': { line: '#ff1744', grid: 'rgba(255, 23, 68, 0.2)' }
    };
    const color = colors[status] || colors['green'];

    // 绘制背景网格
    ctx.strokeStyle = color.grid;
    ctx.lineWidth = 1;

    // 绘制水平网格线
    const gridLines = 3;
    for (let i = 1; i < gridLines; i++) {
        const y = (height / gridLines) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }

    // 绘制垂直网格线
    const verticalGrid = 5;
    for (let i = 1; i < verticalGrid; i++) {
        const x = (width / verticalGrid) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }

    // 准备数据点
    const values = historyData.map(d => d.value);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const padding = 4; // 图表边距

    // 计算坐标
    const points = values.map((val, idx) => ({
        x: (idx / (values.length - 1)) * (width - padding * 2) + padding,
        y: height - padding - ((val - minVal) / (maxVal - minVal || 1)) * (height - padding * 2)
    }));

    // 绘制渐变填充
    ctx.beginPath();
    ctx.moveTo(points[0].x, height);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, height);
    ctx.closePath();
    ctx.fillStyle = `${color.line}33`; // 20% opacity
    ctx.fill();

    // 绘制折线
    ctx.beginPath();
    ctx.strokeStyle = color.line;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    points.forEach((p, idx) => {
        if (idx === 0) {
            ctx.moveTo(p.x, p.y);
        } else {
            ctx.lineTo(p.x, p.y);
        }
    });
    ctx.stroke();

    // 绘制端点
    points.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = color.line;
        ctx.fill();
    });
}

/**
 * 生成模拟历史数据（当 API 返回空时使用）
 * @returns {Array} 30 天模拟历史数据
 */
function generateMockHistory() {
    const history = [];
    const baseValue = 50 + Math.random() * 30;
    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        history.push({
            date: date.toISOString().split('T')[0],
            value: baseValue + (Math.random() - 0.5) * 10
        });
    }
    return history;
}

/**
 * 为所有指标卡片绘制迷你图
 * @param {Array} metrics - 指标数据数组
 */
async function drawAllMiniCharts(metrics) {
    for (const metric of metrics) {
        try {
            const history = await fetchMetricHistory(metric.id);
            if (history && history.history) {
                await drawMiniChart(`chart-${metric.id}`, history.history, metric.status);
            }
        } catch (error) {
            console.warn(`Failed to fetch history for metric ${metric.id}:`, error);
            // 使用模拟数据绘制
            await drawMiniChart(`chart-${metric.id}`, generateMockHistory(), metric.status);
        }
    }
}

// ============================================
// Alert Modal Functions (Task 19)
// ============================================

// Track current alert queue for batch display
let alertQueue = [];
let currentAlertIndex = 0;
const BATCH_SIZE = 3; // Show up to 3 alerts per modal

/**
 * 显示告警弹窗
 * @param {Array} alerts - 告警列表
 */
function showAlertModal(alerts) {
    const modal = document.getElementById('alert-modal');
    const modalBody = document.getElementById('alert-modal-body');
    const closeBtn = document.getElementById('alert-modal-close');

    if (!modal || !modalBody) {
        console.error('Alert modal elements not found');
        return;
    }

    // Store alerts in queue
    alertQueue = alerts;
    currentAlertIndex = 0;

    // Render first batch of alerts
    renderAlertBatch();

    // Show modal
    modal.style.display = 'flex';

    // Setup close button handler
    closeBtn.onclick = closeAlertModal;

    // Close on background click
    modal.onclick = function(e) {
        if (e.target === modal) {
            closeAlertModal();
        }
    };

    // Close on Escape key
    document.onkeydown = function(e) {
        if (e.key === 'Escape' && modal.style.display !== 'none') {
            closeAlertModal();
        }
    };
}

/**
 * 渲染一批告警到弹窗
 */
function renderAlertBatch() {
    const modalBody = document.getElementById('alert-modal-body');
    const endIndex = Math.min(currentAlertIndex + BATCH_SIZE, alertQueue.length);
    const currentBatch = alertQueue.slice(currentAlertIndex, endIndex);

    modalBody.innerHTML = '';

    currentBatch.forEach(alert => {
        const alertItem = document.createElement('div');
        alertItem.className = 'alert-item';
        alertItem.innerHTML = `
            <div class="alert-item-header">
                <span class="alert-dept">${alert.dept || '未知科室'}</span>
                <span class="alert-severity ${alert.severity || 'high'}">${getSeverityText(alert.severity || 'high')}</span>
            </div>
            <div class="alert-item-body">
                <div class="alert-metric-name">${alert.metric}</div>
                <div class="alert-metric-values">
                    <span class="alert-current">当前值: <strong>${alert.value}</strong></span>
                    <span class="alert-target">目标值: <strong>${alert.target}</strong></span>
                </div>
                <div class="alert-time">${formatAlertTime(alert.timestamp)}</div>
            </div>
            <button class="alert-ack-btn" data-alert-id="${alert.id}">确认处理</button>
        `;

        // Add acknowledge handler
        const ackBtn = alertItem.querySelector('.alert-ack-btn');
        ackBtn.onclick = async function() {
            const alertId = this.getAttribute('data-alert-id');
            await handleAcknowledge(alertId, alertItem);
        };

        modalBody.appendChild(alertItem);
    });

    // Add "Next" button if there are more alerts
    if (endIndex < alertQueue.length) {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'alert-next-btn';
        nextBtn.textContent = `还有 ${alertQueue.length - endIndex} 条告警，继续查看 →`;
        nextBtn.onclick = function() {
            currentAlertIndex = endIndex;
            renderAlertBatch();
        };
        modalBody.appendChild(nextBtn);
    }
}

/**
 * 处理告警确认
 * @param {string} alertId - 告警ID
 * @param {HTMLElement} alertItem - 告警项 DOM 元素
 */
async function handleAcknowledge(alertId, alertItem) {
    try {
        const result = await acknowledgeAlert(alertId);
        if (result.success) {
            // Remove from queue
            const idx = alertQueue.findIndex(a => a.id === alertId);
            if (idx !== -1) {
                alertQueue.splice(idx, 1);
            }

            // Animate removal
            alertItem.style.transition = 'opacity 0.3s, transform 0.3s';
            alertItem.style.opacity = '0';
            alertItem.style.transform = 'translateX(100px)';

            setTimeout(() => {
                alertItem.remove();

                // If no more alerts in current batch, check queue
                if (alertQueue.length === 0) {
                    closeAlertModal();
                } else if (document.querySelectorAll('.alert-item').length === 0) {
                    // Load next batch
                    renderAlertBatch();
                }
            }, 300);
        }
    } catch (error) {
        console.error('Failed to acknowledge alert:', error);
        alertItem.querySelector('.alert-ack-btn').textContent = '确认失败，请重试';
    }
}

/**
 * 关闭告警弹窗
 */
function closeAlertModal() {
    const modal = document.getElementById('alert-modal');
    if (modal) {
        modal.style.display = 'none';
    }

    // Remove keyboard handler
    document.onkeydown = null;

    // Refresh alert badges after closing
    loadAlertBadges();
}

/**
 * 获取告警严重程度文本
 * @param {string} severity - 严重程度
 * @returns {string} 严重程度文本
 */
function getSeverityText(severity) {
    const severityMap = {
        'high': '严重',
        'medium': '中等',
        'low': '轻微'
    };
    return severityMap[severity] || '未知';
}

/**
 * 格式化告警时间
 * @param {string} timestamp - 时间戳
 * @returns {string} 格式化的时间字符串
 */
function formatAlertTime(timestamp) {
    if (!timestamp) return '未知时间';
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * 检查并显示告警弹窗（页面加载时调用）
 */
async function checkAndShowAlerts() {
    try {
        const alerts = await fetchAlerts(false);
        if (alerts && alerts.length > 0) {
            showAlertModal(alerts);
        }
    } catch (error) {
        console.error('Failed to check alerts:', error);
    }
}

