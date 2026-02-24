/**
 * @file parser.js - 模块解析器
 * @description
 * 使用 Babel 解析模块，提取依赖关系。
 * 
 * 解析流程：
 * 1. 读取文件内容
 * 2. 使用 @babel/parser 解析为 AST
 * 3. 使用 @babel/traverse 遍历 AST
 * 4. 提取 import/require 语句
 * 5. 使用 @babel/core 转换代码
 * 
 * AST（抽象语法树）是代码的树状表示：
 * 
 * ```javascript
 * import foo from './foo'
 * ```
 * 
 * 会被解析为：
 * ```
 * {
 *   type: 'ImportDeclaration',
 *   source: { value: './foo' },
 *   specifiers: [...]
 * }
 * ```
 */

import fs from 'fs';
import path from 'path';
import * as babelParser from '@babel/parser';
import babelTraverse from '@babel/traverse';
import * as babelCore from '@babel/core';

// 处理 ES 模块和 CommonJS 的兼容性
const traverse = babelTraverse.default || babelTraverse;

/**
 * 解析模块
 * 
 * @description
 * 读取并解析一个模块文件，返回模块信息。
 * 
 * @param {string} filePath - 文件绝对路径
 * @param {Object} options - 配置选项
 * @returns {Object} 模块信息
 * @returns {string} .id - 模块 ID
 * @returns {string} .filePath - 文件路径
 * @returns {Array} .dependencies - 依赖列表
 * @returns {string} .code - 转换后的代码
 */
export function parseModule(filePath, options = {}) {
  // 读取文件内容
  let content = fs.readFileSync(filePath, 'utf-8');

  // 应用 Loader
  content = applyLoaders(filePath, content, options);

  // 解析为 AST
  const ast = babelParser.parse(content, {
    sourceType: 'module',
    plugins: ['jsx'],
  });

  // 提取依赖
  const dependencies = [];

  traverse(ast, {
    // 处理 import 语句
    // import foo from './foo'
    ImportDeclaration({ node }) {
      dependencies.push(node.source.value);
    },

    // 处理 require 语句
    // const foo = require('./foo')
    CallExpression({ node }) {
      if (
        node.callee.type === 'Identifier' &&
        node.callee.name === 'require' &&
        node.arguments.length === 1 &&
        node.arguments[0].type === 'StringLiteral'
      ) {
        dependencies.push(node.arguments[0].value);
      }
    },
  });

  // 使用 Babel 转换代码（ES6 -> ES5）
  const { code } = babelCore.transformFromAstSync(ast, content, {
    presets: ['@babel/preset-env'],
  });

  return {
    id: filePath,
    filePath,
    dependencies,
    code,
  };
}

/**
 * 应用 Loader
 * 
 * @description
 * Loader 用于转换模块内容。
 * 例如：将 CSS 转换为 JS，将图片转换为 base64 等。
 * 
 * Loader 执行顺序：从右到左，从下到上
 * 
 * @example
 * ```javascript
 * // webpack.config.js
 * module: {
 *   rules: [
 *     {
 *       test: /\.css$/,
 *       use: ['style-loader', 'css-loader']
 *       // 执行顺序：css-loader -> style-loader
 *     }
 *   ]
 * }
 * ```
 * 
 * @param {string} filePath - 文件路径
 * @param {string} content - 文件内容
 * @param {Object} options - 配置选项
 * @returns {string} 转换后的内容
 */
function applyLoaders(filePath, content, options) {
  const rules = options.module?.rules || [];
  
  for (const rule of rules) {
    // 检查文件是否匹配规则
    if (rule.test && rule.test.test(filePath)) {
      // 获取 loader 列表
      const loaders = rule.use || [];
      
      // 从右到左执行 loader
      for (let i = loaders.length - 1; i >= 0; i--) {
        const loader = loaders[i];
        
        if (typeof loader === 'function') {
          // loader 是函数
          content = loader(content, filePath);
        } else if (typeof loader === 'string') {
          // loader 是字符串（路径）
          const loaderFn = require(loader);
          content = loaderFn(content, filePath);
        } else if (typeof loader === 'object' && loader.loader) {
          // loader 是对象 { loader: ..., options: ... }
          const loaderFn = typeof loader.loader === 'function' 
            ? loader.loader 
            : require(loader.loader);
          content = loaderFn(content, filePath, loader.options);
        }
      }
    }
  }
  
  return content;
}

/**
 * 解析模块路径
 * 
 * @description
 * 将相对路径解析为绝对路径。
 * 
 * @param {string} from - 当前模块路径
 * @param {string} request - 请求的模块路径
 * @param {Object} options - 配置选项
 * @returns {string} 绝对路径
 */
export function resolveModule(from, request, options = {}) {
  // 如果是相对路径
  if (request.startsWith('.') || request.startsWith('/')) {
    const dir = path.dirname(from);
    let resolvedPath = path.resolve(dir, request);

    // 尝试添加扩展名
    const extensions = options.resolve?.extensions || ['.js', '.json'];
    
    if (!fs.existsSync(resolvedPath)) {
      for (const ext of extensions) {
        if (fs.existsSync(resolvedPath + ext)) {
          resolvedPath = resolvedPath + ext;
          break;
        }
      }
    }

    // 尝试解析目录的 index 文件
    if (fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isDirectory()) {
      for (const ext of extensions) {
        const indexPath = path.join(resolvedPath, 'index' + ext);
        if (fs.existsSync(indexPath)) {
          resolvedPath = indexPath;
          break;
        }
      }
    }

    return resolvedPath;
  }

  // 如果是 alias
  const alias = options.resolve?.alias || {};
  for (const [key, value] of Object.entries(alias)) {
    if (request === key || request.startsWith(key + '/')) {
      return request.replace(key, value);
    }
  }

  // 如果是 node_modules
  // 这里简化处理，实际 Webpack 会查找 node_modules
  return request;
}
