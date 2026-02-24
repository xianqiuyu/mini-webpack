/**
 * @file json-loader.js - JSON Loader
 * @description
 * 将 JSON 文件转换为 JavaScript 模块。
 * 
 * 注意：Webpack 5 已内置 JSON 处理，不再需要 json-loader。
 * 这里仅作为 Loader 机制的演示。
 */

/**
 * JSON Loader
 * 
 * @param {string} source - JSON 源代码
 * @param {string} filePath - 文件路径
 * @param {Object} options - Loader 选项
 * @returns {string} 转换后的 JS 代码
 */
export default function jsonLoader(source, filePath, options = {}) {
  // 验证 JSON 格式
  try {
    JSON.parse(source);
  } catch (error) {
    throw new Error(`Invalid JSON in ${filePath}: ${error.message}`);
  }

  // 返回 JS 模块
  return `module.exports = ${source};`;
}
