/**
 * 问候模块
 * 演示 ES Module 的导入导出
 */

import { capitalize } from './utils.js';

/**
 * 生成问候语
 * @param {string} name - 名字
 * @returns {string} 问候语
 */
export function greet(name) {
  return `Hello, ${capitalize(name)}! 👋`;
}

/**
 * 生成告别语
 * @param {string} name - 名字
 * @returns {string} 告别语
 */
export function farewell(name) {
  return `Goodbye, ${capitalize(name)}! 👋`;
}

export default {
  greet,
  farewell,
};
