/**
 * 数学运算模块
 * 演示 ES Module 的具名导出
 */

/**
 * 加法
 */
export function add(a, b) {
  return a + b;
}

/**
 * 减法
 */
export function subtract(a, b) {
  return a - b;
}

/**
 * 乘法
 */
export function multiply(a, b) {
  return a * b;
}

/**
 * 除法
 */
export function divide(a, b) {
  if (b === 0) {
    throw new Error('Division by zero');
  }
  return a / b;
}
