/**
 * @file css-loader.js - CSS Loader
 * @description
 * 将 CSS 文件转换为 JavaScript 模块。
 * 
 * Loader 是什么？
 * Loader 是 Webpack 的转换器，用于将非 JS 文件转换为 JS 模块。
 * 
 * Loader 的特点：
 * 1. 单一职责：每个 Loader 只做一件事
 * 2. 链式调用：可以串联多个 Loader
 * 3. 无状态：Loader 不保存状态
 * 
 * CSS Loader 的作用：
 * 将 CSS 代码包装成 JS 模块导出
 */

/**
 * CSS Loader
 * 
 * @param {string} source - CSS 源代码
 * @param {string} filePath - 文件路径
 * @param {Object} options - Loader 选项
 * @returns {string} 转换后的 JS 代码
 */
export default function cssLoader(source, filePath, options = {}) {
  // 转义特殊字符
  const escapedCSS = source
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r');

  // 返回 JS 模块
  return `
// CSS 模块: ${filePath}
const css = '${escapedCSS}';

// 导出 CSS 字符串
module.exports = css;

// 如果需要，也可以直接注入到 DOM
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
}
`;
}
