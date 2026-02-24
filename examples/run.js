/**
 * 运行示例
 */

import path from 'path';
import { fileURLToPath } from 'url';
import miniWebpack from '../src/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 运行打包
miniWebpack({
  entry: './examples/src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js',
  },
  context: path.resolve(__dirname, '..'),
});
