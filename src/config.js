/**
 * @file config.js - 默认配置
 * @description
 * Mini Webpack 的默认配置项
 */

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * 默认配置
 */
export const defaultConfig = {
  // 入口文件
  entry: './src/index.js',

  // 输出配置
  output: {
    path: path.resolve(__dirname, '../dist'),
    filename: 'bundle.js',
  },

  // 模块配置
  module: {
    rules: [],
  },

  // 插件
  plugins: [],

  // 模式
  mode: 'development',

  // 解析配置
  resolve: {
    extensions: ['.js', '.json'],
    alias: {},
  },
};
