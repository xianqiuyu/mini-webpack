/**
 * @file dependency-graph.js - 依赖图构建
 * @description
 * 构建模块依赖图是 Webpack 的核心功能之一。
 * 
 * 依赖图是什么？
 * 依赖图是一个有向图，描述了模块之间的依赖关系。
 * 
 * ```
 *         entry.js
 *        /        \
 *     a.js        b.js
 *       \         /
 *        common.js
 * ```
 * 
 * 构建过程：
 * 1. 从入口文件开始
 * 2. 解析模块，获取依赖
 * 3. 递归处理每个依赖
 * 4. 使用广度优先遍历构建图
 */

import { parseModule, resolveModule } from './parser.js';

/**
 * 构建依赖图
 * 
 * @description
 * 使用广度优先搜索（BFS）遍历所有模块，构建依赖图。
 * 
 * 为什么用 BFS 而不是 DFS？
 * - BFS 可以更好地处理循环依赖
 * - BFS 的层级关系更清晰
 * 
 * @param {string} entry - 入口文件路径
 * @param {Object} options - 配置选项
 * @returns {Array} 依赖图（模块数组）
 */
export function buildDependencyGraph(entry, options = {}) {
  // 解析入口模块
  const entryModule = parseModule(entry, options);

  // 使用队列进行 BFS
  const queue = [entryModule];
  
  // 记录已处理的模块，避免重复处理
  const visited = new Set([entry]);

  // 依赖图
  const graph = [];

  // BFS 遍历
  while (queue.length > 0) {
    const module = queue.shift();
    graph.push(module);

    // 处理当前模块的依赖
    const mapping = {};

    for (const dependency of module.dependencies) {
      // 解析依赖的绝对路径
      const absolutePath = resolveModule(module.filePath, dependency, options);

      // 建立映射关系（相对路径 -> 绝对路径）
      mapping[dependency] = absolutePath;

      // 如果还没处理过这个模块
      if (!visited.has(absolutePath)) {
        visited.add(absolutePath);

        try {
          // 解析依赖模块
          const dependencyModule = parseModule(absolutePath, options);
          queue.push(dependencyModule);
        } catch (error) {
          console.warn(`⚠️ 无法解析模块: ${dependency}`);
          console.warn(`   绝对路径: ${absolutePath}`);
          console.warn(`   错误: ${error.message}`);
        }
      }
    }

    // 保存依赖映射
    module.mapping = mapping;
  }

  return graph;
}

/**
 * 打印依赖图
 * 
 * @description
 * 以树形结构打印依赖图，便于调试。
 * 
 * @param {Array} graph - 依赖图
 * @param {string} entry - 入口文件路径
 */
export function printDependencyGraph(graph, entry) {
  console.log('\n📊 依赖图:');
  console.log('='.repeat(50));

  // 建立路径到模块的映射
  const moduleMap = new Map();
  for (const module of graph) {
    moduleMap.set(module.filePath, module);
  }

  // 递归打印
  function print(filePath, depth = 0, visited = new Set()) {
    const indent = '  '.repeat(depth);
    const module = moduleMap.get(filePath);
    
    if (!module) {
      console.log(`${indent}└── ${filePath} (external)`);
      return;
    }

    const deps = Object.keys(module.mapping || {});
    
    if (visited.has(filePath)) {
      console.log(`${indent}└── ${filePath} (circular)`);
      return;
    }

    visited.add(filePath);
    console.log(`${indent}└── ${filePath}`);

    for (const dep of deps) {
      const absolutePath = module.mapping[dep];
      print(absolutePath, depth + 1, new Set(visited));
    }
  }

  print(entry);
  console.log('='.repeat(50));
}

/**
 * 检测循环依赖
 * 
 * @description
 * 使用 DFS 检测依赖图中是否存在循环。
 * 
 * @param {Array} graph - 依赖图
 * @param {string} entry - 入口文件路径
 * @returns {Array} 循环依赖路径数组
 */
export function detectCircularDependencies(graph, entry) {
  const moduleMap = new Map();
  for (const module of graph) {
    moduleMap.set(module.filePath, module);
  }

  const cycles = [];
  const visited = new Set();
  const stack = [];

  function dfs(filePath) {
    if (stack.includes(filePath)) {
      // 发现循环
      const cycleStart = stack.indexOf(filePath);
      const cycle = [...stack.slice(cycleStart), filePath];
      cycles.push(cycle);
      return;
    }

    if (visited.has(filePath)) {
      return;
    }

    visited.add(filePath);
    stack.push(filePath);

    const module = moduleMap.get(filePath);
    if (module && module.mapping) {
      for (const dep of Object.values(module.mapping)) {
        dfs(dep);
      }
    }

    stack.pop();
  }

  dfs(entry);

  return cycles;
}
