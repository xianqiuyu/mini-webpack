/**
 * @file compiler.js - 编译器核心
 * @description
 * Compiler 是 Webpack 的核心类，负责：
 * 1. 管理整个编译生命周期
 * 2. 调度各个钩子（Hooks）
 * 3. 生成最终的打包文件
 * 
 * Webpack 的 Tapable 插件系统：
 * Webpack 使用 Tapable 库来管理插件钩子，
 * 这里我们简化实现，使用事件发射器模式。
 * 
 * 编译流程：
 * entryOption -> beforeRun -> run -> beforeCompile -> compile
 * -> make -> afterCompile -> emit -> afterEmit -> done
 */

import fs from 'fs';
import path from 'path';
import { parseModule } from './parser.js';
import { buildDependencyGraph } from './dependency-graph.js';
import { generateBundle } from './generator.js';

/**
 * 简单的钩子系统
 * 模拟 Webpack 的 Tapable
 */
class Hook {
  constructor() {
    this.taps = [];
  }

  /**
   * 注册钩子
   * @param {string} name - 插件名称
   * @param {Function} fn - 回调函数
   */
  tap(name, fn) {
    this.taps.push({ name, fn });
  }

  /**
   * 触发钩子
   * @param {...any} args - 参数
   */
  call(...args) {
    for (const { fn } of this.taps) {
      fn(...args);
    }
  }
}

/**
 * Compiler 类 - 编译器核心
 * 
 * @description
 * Compiler 负责整个编译过程的调度。
 * 
 * 主要属性：
 * - options: 配置对象
 * - hooks: 生命周期钩子
 * - modules: 所有模块
 * - chunks: 代码块
 * - assets: 输出资源
 */
class Compiler {
  constructor(options) {
    // 保存配置
    this.options = options;

    // 工作目录
    this.context = options.context || process.cwd();

    // ==================== 生命周期钩子 ====================
    // 模拟 Webpack 的 Tapable 钩子系统
    this.hooks = {
      /** 入口选项处理 */
      entryOption: new Hook(),
      /** 运行前 */
      beforeRun: new Hook(),
      /** 运行 */
      run: new Hook(),
      /** 编译前 */
      beforeCompile: new Hook(),
      /** 编译 */
      compile: new Hook(),
      /** 构建模块 */
      make: new Hook(),
      /** 编译后 */
      afterCompile: new Hook(),
      /** 输出前 */
      emit: new Hook(),
      /** 输出后 */
      afterEmit: new Hook(),
      /** 完成 */
      done: new Hook(),
    };

    // ==================== 编译数据 ====================
    
    /** 所有模块 */
    this.modules = [];
    
    /** 模块映射（路径 -> 模块） */
    this.moduleMap = new Map();
    
    /** 代码块 */
    this.chunks = [];
    
    /** 输出资源 */
    this.assets = {};

    // 注册插件
    this._initPlugins();
  }

  /**
   * 初始化插件
   * 
   * @description
   * 遍历配置中的插件，调用其 apply 方法。
   * 插件通过 apply 方法向钩子注册回调。
   */
  _initPlugins() {
    const plugins = this.options.plugins || [];
    for (const plugin of plugins) {
      if (typeof plugin.apply === 'function') {
        plugin.apply(this);
      }
    }
  }

  /**
   * 运行编译
   * 
   * @description
   * 这是编译的主入口，会依次触发各个生命周期钩子。
   */
  run() {
    console.log('\n🚀 Mini Webpack 开始编译...\n');

    // 触发钩子
    this.hooks.beforeRun.call(this);
    this.hooks.run.call(this);
    this.hooks.beforeCompile.call(this);
    this.hooks.compile.call(this);

    // 核心编译流程
    this._compile();

    // 触发钩子
    this.hooks.afterCompile.call(this);
    this.hooks.emit.call(this);

    // 输出文件
    this._emit();

    // 触发钩子
    this.hooks.afterEmit.call(this);
    this.hooks.done.call(this);

    console.log('\n✅ 编译完成！\n');
  }

  /**
   * 核心编译流程
   * 
   * @description
   * 1. 从入口文件开始
   * 2. 解析模块，提取依赖
   * 3. 递归处理所有依赖
   * 4. 生成依赖图
   * 5. 生成打包代码
   */
  _compile() {
    const entry = this.options.entry;
    const entryPath = path.resolve(this.context, entry);

    console.log(`📦 入口文件: ${entry}`);

    // 构建依赖图
    const graph = buildDependencyGraph(entryPath, this.options);

    console.log(`📊 共发现 ${graph.length} 个模块`);

    // 保存模块
    this.modules = graph;

    // 生成打包代码
    const bundleCode = generateBundle(graph, entryPath);

    // 保存资源
    const outputFilename = this.options.output.filename;
    this.assets[outputFilename] = bundleCode;
  }

  /**
   * 输出文件
   * 
   * @description
   * 将打包后的代码写入文件系统
   */
  _emit() {
    const outputPath = this.options.output.path;

    // 确保输出目录存在
    if (!fs.existsSync(outputPath)) {
      fs.mkdirSync(outputPath, { recursive: true });
    }

    // 写入所有资源
    for (const [filename, content] of Object.entries(this.assets)) {
      const filePath = path.join(outputPath, filename);
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log(`📝 输出: ${filePath}`);
    }
  }
}

export default Compiler;
