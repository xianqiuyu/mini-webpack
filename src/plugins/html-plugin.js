/**
 * @file html-plugin.js - HTML 插件
 * @description
 * 自动生成 HTML 文件，并注入打包后的资源。
 * 类似于 HtmlWebpackPlugin。
 * 
 * Plugin 是什么？
 * Plugin 是 Webpack 的扩展系统，可以在编译的各个阶段执行自定义逻辑。
 * 
 * Plugin 与 Loader 的区别：
 * - Loader：转换文件内容，针对特定文件类型
 * - Plugin：扩展 Webpack 功能，可以访问整个编译过程
 * 
 * Plugin 的实现：
 * 1. 是一个类或函数
 * 2. 有一个 apply 方法
 * 3. 在 apply 中向钩子注册回调
 */

import fs from 'fs';
import path from 'path';

/**
 * HTML Plugin
 * 
 * @class
 * @description
 * 在打包完成后生成 HTML 文件。
 * 
 * @example
 * ```javascript
 * new HtmlPlugin({
 *   template: './src/index.html',
 *   filename: 'index.html',
 *   title: 'My App'
 * })
 * ```
 */
class HtmlPlugin {
  /**
   * @param {Object} options - 插件选项
   * @param {string} options.template - 模板文件路径
   * @param {string} options.filename - 输出文件名
   * @param {string} options.title - HTML 标题
   */
  constructor(options = {}) {
    this.options = {
      template: null,
      filename: 'index.html',
      title: 'Mini Webpack App',
      ...options,
    };
  }

  /**
   * 应用插件
   * 
   * @description
   * Webpack 会在初始化时调用 apply 方法。
   * 插件在 apply 中向 Compiler 的钩子注册回调。
   * 
   * @param {Compiler} compiler - 编译器实例
   */
  apply(compiler) {
    // 在 emit 钩子中生成 HTML
    compiler.hooks.emit.tap('HtmlPlugin', (compiler) => {
      const outputPath = compiler.options.output.path;
      const outputFilename = compiler.options.output.filename;

      let html;

      if (this.options.template) {
        // 使用模板
        const templatePath = path.resolve(compiler.context, this.options.template);
        html = fs.readFileSync(templatePath, 'utf-8');
      } else {
        // 生成默认 HTML
        html = this._generateDefaultHtml();
      }

      // 注入脚本
      html = this._injectScript(html, outputFilename);

      // 添加到资源
      compiler.assets[this.options.filename] = html;

      console.log(`📄 生成 HTML: ${this.options.filename}`);
    });
  }

  /**
   * 生成默认 HTML
   */
  _generateDefaultHtml() {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${this.options.title}</title>
</head>
<body>
  <div id="root"></div>
  <!-- SCRIPT_PLACEHOLDER -->
</body>
</html>`;
  }

  /**
   * 注入脚本标签
   */
  _injectScript(html, scriptPath) {
    const scriptTag = `<script src="${scriptPath}"></script>`;

    // 替换占位符或在 body 结束前注入
    if (html.includes('<!-- SCRIPT_PLACEHOLDER -->')) {
      return html.replace('<!-- SCRIPT_PLACEHOLDER -->', scriptTag);
    }

    return html.replace('</body>', `  ${scriptTag}\n</body>`);
  }
}

export default HtmlPlugin;
