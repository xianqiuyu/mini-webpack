/**
 * @file clean-plugin.js - 清理插件
 * @description
 * 在构建前清理输出目录。
 * 类似于 CleanWebpackPlugin。
 */

import fs from 'fs';
import path from 'path';

/**
 * Clean Plugin
 * 
 * @class
 * @description
 * 在每次构建前清空输出目录。
 */
class CleanPlugin {
  /**
   * @param {Object} options - 插件选项
   * @param {boolean} options.dry - 是否仅模拟，不实际删除
   * @param {Array} options.keep - 保留的文件/目录
   */
  constructor(options = {}) {
    this.options = {
      dry: false,
      keep: [],
      ...options,
    };
  }

  /**
   * 应用插件
   * 
   * @param {Compiler} compiler - 编译器实例
   */
  apply(compiler) {
    // 在 beforeRun 钩子中清理
    compiler.hooks.beforeRun.tap('CleanPlugin', (compiler) => {
      const outputPath = compiler.options.output.path;

      if (fs.existsSync(outputPath)) {
        if (this.options.dry) {
          console.log(`🧹 [Dry Run] 将清理目录: ${outputPath}`);
        } else {
          this._cleanDirectory(outputPath);
          console.log(`🧹 已清理目录: ${outputPath}`);
        }
      }
    });
  }

  /**
   * 递归清理目录
   * 
   * @param {string} dirPath - 目录路径
   */
  _cleanDirectory(dirPath) {
    if (!fs.existsSync(dirPath)) {
      return;
    }

    const files = fs.readdirSync(dirPath);

    for (const file of files) {
      const filePath = path.join(dirPath, file);

      // 检查是否需要保留
      if (this.options.keep.some(pattern => {
        if (typeof pattern === 'string') {
          return file === pattern;
        }
        if (pattern instanceof RegExp) {
          return pattern.test(file);
        }
        return false;
      })) {
        continue;
      }

      const stat = fs.statSync(filePath);

      if (stat.isDirectory()) {
        this._cleanDirectory(filePath);
        fs.rmdirSync(filePath);
      } else {
        fs.unlinkSync(filePath);
      }
    }
  }
}

export default CleanPlugin;
