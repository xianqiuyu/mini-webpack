/**
 * @file index.js - Mini Webpack 入口
 * @description
 * 一个简易版的 Webpack 实现，用于理解模块打包原理。
 * 
 * Webpack 的核心工作流程：
 * 1. 读取入口文件
 * 2. 分析模块依赖（AST 解析）
 * 3. 递归构建依赖图
 * 4. 生成打包后的代码
 * 
 * @author Mini Webpack
 * @version 1.0.0
 */

import Compiler from './compiler.js';
import { defaultConfig } from './config.js';

/**
 * Mini Webpack 打包函数
 * 
 * @description
 * 这是打包的主入口函数。
 * 
 * @example
 * ```javascript
 * miniWebpack({
 *   entry: './src/index.js',
 *   output: {
 *     path: './dist',
 *     filename: 'bundle.js'
 *   }
 * });
 * ```
 * 
 * @param {Object} config - 配置对象
 * @param {string} config.entry - 入口文件路径
 * @param {Object} config.output - 输出配置
 * @param {string} config.output.path - 输出目录
 * @param {string} config.output.filename - 输出文件名
 * @param {Array} config.module.rules - Loader 规则
 * @param {Array} config.plugins - 插件数组
 */
function miniWebpack(config = {}) {
  // 合并默认配置
  const mergedConfig = {
    ...defaultConfig,
    ...config,
    output: {
      ...defaultConfig.output,
      ...config.output,
    },
    module: {
      rules: [...(defaultConfig.module?.rules || []), ...(config.module?.rules || [])],
    },
    plugins: [...(defaultConfig.plugins || []), ...(config.plugins || [])],
  };

  // 创建编译器
  const compiler = new Compiler(mergedConfig);

  // 运行编译
  compiler.run();

  return compiler;
}

export default miniWebpack;
export { Compiler };
