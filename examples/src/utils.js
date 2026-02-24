/**
 * 工具函数模块
 * 演示共享模块的使用
 */

/**
 * 首字母大写
 * @param {string} str - 输入字符串
 * @returns {string} 首字母大写的字符串
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * 将字符串转换为小写
 * @param {string} str - 输入字符串
 * @returns {string} 小写字符串
 */
export function toLowerCase(str) {
  return str.toLowerCase();
}

/**
 * 将字符串转换为大写
 * @param {string} str - 输入字符串
 * @returns {string} 大写字符串
 */
export function toUpperCase(str) {
  return str.toUpperCase();
}
