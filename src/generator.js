/**
 * @file generator.js - 代码生成器
 * @description
 * 将依赖图转换为可执行的打包代码。
 * 
 * Webpack 打包后的代码结构：
 * ```javascript
 * (function(modules) {
 *   // 模块缓存
 *   var installedModules = {};
 *   
 *   // require 函数
 *   function __webpack_require__(moduleId) {
 *     // 检查缓存
 *     if (installedModules[moduleId]) {
 *       return installedModules[moduleId].exports;
 *     }
 *     // 创建模块
 *     var module = installedModules[moduleId] = {
 *       exports: {}
 *     };
 *     // 执行模块
 *     modules[moduleId].call(module.exports, module, module.exports, __webpack_require__);
 *     return module.exports;
 *   }
 *   
 *   // 加载入口模块
 *   return __webpack_require__('./src/index.js');
 * })({
 *   './src/index.js': function(module, exports, require) {
 *     // 模块代码
 *   },
 *   './src/foo.js': function(module, exports, require) {
 *     // 模块代码
 *   }
 * });
 * ```
 */

/**
 * 生成打包代码
 * 
 * @description
 * 核心思路：
 * 1. 创建一个 IIFE（立即执行函数）
 * 2. 将所有模块作为对象传入
 * 3. 实现一个简单的 require 函数
 * 4. 从入口模块开始执行
 * 
 * @param {Array} graph - 依赖图
 * @param {string} entry - 入口文件路径
 * @returns {string} 打包后的代码
 */
export function generateBundle(graph, entry) {
  // 构建模块对象
  let modules = '';

  for (const module of graph) {
    // 处理模块代码
    // 将 import/export 转换后的代码包装成函数
    const code = module.code;
    
    // 依赖映射（相对路径 -> 绝对路径）
    const mapping = JSON.stringify(module.mapping || {});

    modules += `
    // ${module.filePath}
    "${module.filePath}": [
      function(require, module, exports) {
        ${code}
      },
      ${mapping}
    ],`;
  }

  // 生成最终的打包代码
  const bundle = `
/**
 * Mini Webpack 打包输出
 * 生成时间: ${new Date().toISOString()}
 */
(function(modules) {
  /**
   * 模块缓存
   * 已加载的模块会被缓存，避免重复执行
   */
  var installedModules = {};

  /**
   * 模块加载函数
   * 
   * @description
   * 这是 Webpack 的核心运行时函数。
   * 它负责：
   * 1. 检查模块是否已缓存
   * 2. 创建模块对象
   * 3. 执行模块代码
   * 4. 返回模块导出
   * 
   * @param {string} moduleId - 模块 ID（文件路径）
   * @returns {Object} 模块的导出对象
   */
  function __webpack_require__(moduleId) {
    // ===== 1. 检查缓存 =====
    if (installedModules[moduleId]) {
      return installedModules[moduleId].exports;
    }

    // ===== 2. 创建模块 =====
    var module = installedModules[moduleId] = {
      id: moduleId,
      loaded: false,
      exports: {}
    };

    // ===== 3. 获取模块定义 =====
    var [fn, mapping] = modules[moduleId];

    /**
     * 本地 require 函数
     * 将相对路径转换为绝对路径
     */
    function localRequire(relativePath) {
      var absolutePath = mapping[relativePath];
      return __webpack_require__(absolutePath);
    }

    // ===== 4. 执行模块 =====
    fn(localRequire, module, module.exports);

    // ===== 5. 标记已加载 =====
    module.loaded = true;

    // ===== 6. 返回导出 =====
    return module.exports;
  }

  // ==================== 运行时辅助函数 ====================

  /**
   * 模块集合
   */
  __webpack_require__.m = modules;

  /**
   * 模块缓存
   */
  __webpack_require__.c = installedModules;

  /**
   * 定义 getter 函数
   * 用于处理 ES Module 的导出
   */
  __webpack_require__.d = function(exports, name, getter) {
    if (!__webpack_require__.o(exports, name)) {
      Object.defineProperty(exports, name, {
        enumerable: true,
        get: getter
      });
    }
  };

  /**
   * 标记模块为 ES Module
   */
  __webpack_require__.r = function(exports) {
    if (typeof Symbol !== 'undefined' && Symbol.toStringTag) {
      Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
    }
    Object.defineProperty(exports, '__esModule', { value: true });
  };

  /**
   * hasOwnProperty 检查
   */
  __webpack_require__.o = function(object, property) {
    return Object.prototype.hasOwnProperty.call(object, property);
  };

  // ===== 加载入口模块 =====
  return __webpack_require__("${entry}");

})({${modules}
});
`;

  return bundle;
}

/**
 * 生成模块 ID
 * 
 * @description
 * 为模块生成唯一的 ID。
 * 可以是文件路径，也可以是数字索引。
 * 
 * @param {string} filePath - 文件路径
 * @param {number} index - 模块索引
 * @returns {string} 模块 ID
 */
export function generateModuleId(filePath, index) {
  // 简单实现：使用文件路径作为 ID
  return filePath;
}

/**
 * 压缩代码
 * 
 * @description
 * 简单的代码压缩实现。
 * 实际 Webpack 使用 Terser 等专业工具。
 * 
 * @param {string} code - 原始代码
 * @returns {string} 压缩后的代码
 */
export function minifyCode(code) {
  return code
    // 移除注释
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    // 移除多余空白
    .replace(/\s+/g, ' ')
    // 移除不必要的空格
    .replace(/\s*([{};,:])\s*/g, '$1')
    .trim();
}
