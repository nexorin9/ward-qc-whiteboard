/**
 * 指标阈值计算工具
 * Threshold calculation utilities for QC metrics
 */

// 状态常量
const STATUS = {
  GREEN: 'green',    // 达标
  YELLOW: 'yellow',  // 预警
  RED: 'red'         // 超标
};

// 指标类型常量
const METRIC_TYPES = {
  RATE: 'rate',      // 率类指标（百分比）
  COUNT: 'count',    // 次数类指标
  DAYS: 'days'       // 天数类指标
};

/**
 * 计算率类指标的状态
 * - 达标(绿)：current <= target * 0.9
 * - 预警(黄)：current <= target
 * - 超标(红)：current > target
 * @param {number} current 当前值
 * @param {number} target 目标值
 * @returns {string} 状态
 */
function computeRateStatus(current, target) {
  if (current <= target * 0.9) return STATUS.GREEN;
  if (current <= target) return STATUS.YELLOW;
  return STATUS.RED;
}

/**
 * 计算次数类指标的状态
 * - 达标(绿)：current <= target
 * - 预警(黄)：current <= target * 1.2
 * - 超标(红)：current > target * 1.2
 * @param {number} current 当前值
 * @param {number} target 目标值
 * @returns {string} 状态
 */
function computeCountStatus(current, target) {
  if (current <= target) return STATUS.GREEN;
  if (current <= target * 1.2) return STATUS.YELLOW;
  return STATUS.RED;
}

/**
 * 计算天数类指标的状态
 * - 达标(绿)：current <= target
 * - 预警(黄)：current <= target * 1.1
 * - 超标(红)：current > target * 1.1
 * @param {number} current 当前值
 * @param {number} target 目标值
 * @returns {string} 状态
 */
function computeDaysStatus(current, target) {
  if (current <= target) return STATUS.GREEN;
  if (current <= target * 1.1) return STATUS.YELLOW;
  return STATUS.RED;
}

/**
 * 计算指标状态（统一入口）
 * @param {number} current 当前值
 * @param {number} target 目标值
 * @param {string} type 指标类型 (rate/count/days)
 * @returns {string} 状态 (green/yellow/red)
 */
function computeStatus(current, target, type) {
  switch (type) {
    case METRIC_TYPES.RATE:
      return computeRateStatus(current, target);
    case METRIC_TYPES.COUNT:
      return computeCountStatus(current, target);
    case METRIC_TYPES.DAYS:
      return computeDaysStatus(current, target);
    default:
      return computeRateStatus(current, target);
  }
}

module.exports = {
  STATUS,
  METRIC_TYPES,
  computeStatus,
  computeRateStatus,
  computeCountStatus,
  computeDaysStatus
};
